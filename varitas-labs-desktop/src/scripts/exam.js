

(function() {
  'use strict';
  
  let examData, editor, currentFile = 'README.md';
  let files = {};
  let currentFolder = '';
  let expandedFolders = new Set();
  let violationCount = 0;
  let tabSwitchCount = 0;
  let windowBlurCount = 0;
  let devToolsEnabled = false;

  document.addEventListener('DOMContentLoaded', () => {
    console.log('Exam page ready, electronAPI:', !!window.electronAPI);
    if (window.electronAPI) {
      window.electronAPI.on('exam-data', async (data) => {
        console.log('Got exam data:', data);
        examData = data;
        await init();
      });
    } else {
      document.getElementById('exam-title').textContent = 'Error loading';
    }
  });

  async function init() {
    document.getElementById('exam-title').textContent = examData.title;
    document.getElementById('exam-code').textContent = `Code: ${examData.examCode}`;
    
    files['README.md'] = `# ${examData.title}\n\n${examData.description || ''}\n\n## Duration\n${examData.durationMinutes} min\n\n## Instructions\n1. Read requirements carefully\n2. Write your code\n3. Test your implementation\n4. Submit when complete\n\n## ⚠️ EXAM RULES\n- Do NOT switch tabs\n- Do NOT copy/paste code from external sources\n- Do NOT minimize the window\n- All violations are monitored and logged`;
    
    console.log('Loading starter files for exam:', examData.examId);
    const starterResult = await window.electronAPI.invoke('exam:loadStarterFiles', examData.examId);
    
    if (starterResult.success && starterResult.files) {
      const starterFiles = starterResult.files;
      const fileCount = Object.keys(starterFiles).length;
      
      if (fileCount > 0) {
        Object.assign(files, starterFiles);
        
        Object.keys(files).forEach(path => {
          const parts = path.split('/');
          for (let i = 0; i < parts.length - 1; i++) {
            expandedFolders.add(parts.slice(0, i + 1).join('/'));
          }
        });
        
        const javaFiles = Object.keys(files).filter(f => f.endsWith('.java'));
        if (javaFiles.length > 0) {
          currentFile = javaFiles[0];
        }
      } else {
        createDefaultFiles();
      }
    } else {
      createDefaultFiles();
    }
    
    buildFileTree();
    loadEditor();
    startTimer();
    setupUI();
    enforceAntiCheating();
  }

  function createDefaultFiles() {
    files['src/main/java/Main.java'] = 'package com.example;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World!");\n    }\n}';
    currentFile = 'src/main/java/Main.java';
    expandedFolders.add('src');
    expandedFolders.add('src/main');
    expandedFolders.add('src/main/java');
  }

  // =====================================================
  // ANTI-CHEATING SYSTEM
  // =====================================================

  function enforceAntiCheating() {
    console.log('🔒 Enabling anti-cheating measures...');
    
    document.addEventListener('keydown', handleKeyboard, true);
    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      recordViolation('Right-click is disabled during the exam');
    }, true);
    document.addEventListener('visibilitychange', handleTabSwitch);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('paste', handlePasteEvent, true);
    
    addViolationCounter();
    addWarningStyles();
    
    console.log('✅ Anti-cheating enabled');
    showNotification('🔒 Exam monitoring is active', 'info');
  }

  function handleKeyboard(e) {
    const key = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;
    const alt = e.altKey;
    
    // SECRET: Ctrl+Shift+Alt+D to toggle DevTools
    if (ctrl && shift && alt && key === 'd') {
      devToolsEnabled = !devToolsEnabled;
      if (devToolsEnabled) {
        window.electronAPI.invoke('dev:toggleDevTools');
        console.log('🔧 DevTools toggled');
      }
      return;
    }
    
    // Block F12
    if (e.key === 'F12') {
      e.preventDefault();
      e.stopPropagation();
      recordViolation('Developer tools are disabled');
      return false;
    }
    
    // Block Ctrl+Shift+I/J/C (DevTools)
    if (ctrl && shift && ['i', 'j', 'c'].includes(key)) {
      e.preventDefault();
      e.stopPropagation();
      recordViolation('Developer tools are disabled');
      return false;
    }
    
    // Block Ctrl+U (View Source)
    if (ctrl && key === 'u') {
      e.preventDefault();
      e.stopPropagation();
      recordViolation('View source is disabled');
      return false;
    }
    
    // Block PrintScreen
    if (e.key === 'PrintScreen') {
      e.preventDefault();
      e.stopPropagation();
      recordViolation('Screenshots are not allowed');
      return false;
    }
    
    // Handle Ctrl+C (Copy)
    if (ctrl && key === 'c' && !shift) {
      const inEditor = document.activeElement?.closest('#monaco-editor') || 
                       document.activeElement?.closest('.monaco-editor') ||
                       document.querySelector('.monaco-editor.focused');
      
      if (!inEditor) {
        e.preventDefault();
        e.stopPropagation();
        recordViolation('Copy is disabled outside the editor');
        return false;
      }
    }
    
    // Handle Ctrl+V (Paste)
    if (ctrl && key === 'v' && !shift) {
      const inEditor = document.activeElement?.closest('#monaco-editor') || 
                       document.activeElement?.closest('.monaco-editor') ||
                       document.querySelector('.monaco-editor.focused');
      
      if (!inEditor) {
        e.preventDefault();
        e.stopPropagation();
        recordViolation('Paste is disabled outside the editor');
        return false;
      }
    }
    
    // Handle Ctrl+X (Cut)
    if (ctrl && key === 'x' && !shift) {
      const inEditor = document.activeElement?.closest('#monaco-editor') || 
                       document.activeElement?.closest('.monaco-editor') ||
                       document.querySelector('.monaco-editor.focused');
      
      if (!inEditor) {
        e.preventDefault();
        e.stopPropagation();
        recordViolation('Cut is disabled outside the editor');
        return false;
      }
    }
  }

  function handlePasteEvent(e) {
    const inEditor = document.activeElement?.closest('#monaco-editor') || 
                     document.activeElement?.closest('.monaco-editor') ||
                     document.querySelector('.monaco-editor.focused');
    
    if (!inEditor) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    
    const clipboardText = e.clipboardData?.getData('text') || '';
    
    if (clipboardText.length > 100) {
      e.preventDefault();
      e.stopPropagation();
      recordViolation(`Large paste blocked (${clipboardText.length} chars)! Write your own code.`);
      console.log('🚫 Large paste blocked:', clipboardText.length, 'chars');
    } else {
      console.log('📋 Small paste allowed:', clipboardText.length, 'chars');
    }
  }

  function handleTabSwitch() {
    if (document.hidden) {
      tabSwitchCount++;
      recordViolation(`Tab switch detected! (${tabSwitchCount} times)`);
      console.log('🚨 Tab switch detected! Count:', tabSwitchCount);
    }
  }

  function handleWindowBlur() {
    windowBlurCount++;
    recordViolation(`Window lost focus! (${windowBlurCount} times)`);
    showFocusOverlay();
    console.log('🚨 Window lost focus! Count:', windowBlurCount);
  }

  function handleWindowFocus() {
    hideFocusOverlay();
    console.log('✅ Window focus returned');
  }

  // =====================================================
  // VIOLATION RECORDING
  // =====================================================

  function recordViolation(message) {
    violationCount++;
    updateViolationCounter();
    showWarningToast(message);
  }

  function showWarningToast(message) {
    const toast = document.createElement('div');
    toast.className = 'warning-toast';
    toast.innerHTML = `
      <span class="warning-icon">⚠️</span>
      <span class="warning-text">${message}</span>
      <span class="warning-count">Violation #${violationCount}</span>
    `;
    
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function showNotification(message, type) {
    const toast = document.createElement('div');
    toast.className = `notification-toast ${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function showFocusOverlay() {
    let overlay = document.getElementById('focus-overlay');
    
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'focus-overlay';
      overlay.innerHTML = `
        <div class="focus-content">
          <div class="focus-icon">⚠️</div>
          <h2>Window Focus Lost!</h2>
          <p>You switched away from the exam.</p>
          <p>This has been recorded.</p>
          <p class="focus-count">Violations: ${violationCount}</p>
        </div>
      `;
      document.body.appendChild(overlay);
    } else {
      overlay.querySelector('.focus-count').textContent = `Violations: ${violationCount}`;
    }
    
    overlay.classList.add('show');
  }

  function hideFocusOverlay() {
    const overlay = document.getElementById('focus-overlay');
    if (overlay) {
      overlay.classList.remove('show');
    }
  }

  function addViolationCounter() {
    const counter = document.createElement('div');
    counter.id = 'violation-counter';
    counter.innerHTML = `
      <span class="counter-icon">🚨</span>
      <span class="counter-number">0</span>
      <span class="counter-label">violations</span>
    `;
    
    const header = document.querySelector('.exam-header');
    if (header) {
      header.insertBefore(counter, header.querySelector('#submit-exam-btn'));
    }
  }

  function updateViolationCounter() {
    const counter = document.querySelector('#violation-counter .counter-number');
    if (counter) {
      counter.textContent = violationCount;
    }
    
    const counterEl = document.getElementById('violation-counter');
    if (counterEl && violationCount >= 5) {
      counterEl.classList.add('danger');
    }
  }

  function addWarningStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .warning-toast {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff4444, #cc0000);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 4px 20px rgba(255, 0, 0, 0.4);
        z-index: 10000;
        transform: translateX(120%);
        transition: transform 0.3s ease;
        max-width: 400px;
      }
      
      .warning-toast.show {
        transform: translateX(0);
      }
      
      .warning-icon { font-size: 24px; }
      .warning-text { flex: 1; font-weight: 500; }
      .warning-count {
        background: rgba(0,0,0,0.3);
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 11px;
      }
      
      .notification-toast {
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 6px;
        color: white;
        z-index: 10000;
        transform: translateY(100%);
        opacity: 0;
        transition: all 0.3s ease;
      }
      
      .notification-toast.show {
        transform: translateY(0);
        opacity: 1;
      }
      
      .notification-toast.info { background: #667eea; }
      
      #violation-counter {
        display: flex;
        align-items: center;
        gap: 6px;
        background: rgba(255, 68, 68, 0.15);
        border: 1px solid rgba(255, 68, 68, 0.3);
        padding: 6px 12px;
        border-radius: 20px;
        margin-right: 15px;
      }
      
      #violation-counter.danger {
        background: rgba(255, 68, 68, 0.3);
        border-color: #ff4444;
        animation: pulse 1s infinite;
      }
      
      .counter-icon { font-size: 14px; }
      .counter-number { font-weight: bold; color: #ff4444; font-size: 16px; }
      .counter-label { font-size: 11px; color: #888; }
      
      #focus-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.95);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 99999;
      }
      
      #focus-overlay.show { display: flex; }
      
      .focus-content { text-align: center; color: white; }
      .focus-icon { font-size: 80px; margin-bottom: 20px; animation: pulse 1s infinite; }
      .focus-content h2 { color: #ff4444; font-size: 32px; margin-bottom: 15px; }
      .focus-content p { color: #ccc; font-size: 18px; margin-bottom: 10px; }
      .focus-count {
        margin-top: 20px;
        background: rgba(255, 68, 68, 0.2);
        display: inline-block;
        padding: 10px 25px;
        border-radius: 6px;
        color: #ff4444;
        font-weight: bold;
      }
      
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.05); opacity: 0.8; }
      }
    `;
    document.head.appendChild(style);
  }

  // =====================================================
  // FILE TREE & EDITOR
  // =====================================================

  function buildFileTree() {
    const fileTree = document.querySelector('.file-tree');
    fileTree.innerHTML = '';
    
    const tree = {};
    Object.keys(files).forEach(filePath => {
      const parts = filePath.split('/');
      let current = tree;
      
      parts.forEach((part, index) => {
        if (index === parts.length - 1) {
          if (!current._files) current._files = [];
          current._files.push(filePath);
        } else {
          if (!current[part]) {
            current[part] = { 
              _path: parts.slice(0, index + 1).join('/'),
              _name: part
            };
          }
          current = current[part];
        }
      });
    });
    
    function renderTree(node, container, level = 0) {
      const entries = Object.keys(node).filter(k => k !== '_files' && k !== '_path' && k !== '_name').sort();
      
      entries.forEach(key => {
        const folderPath = node[key]._path;
        const isExpanded = expandedFolders.has(folderPath);
        
        const folderItem = document.createElement('div');
        folderItem.className = 'file-item folder-item';
        folderItem.style.paddingLeft = `${level * 15 + 5}px`;
        folderItem.dataset.folder = folderPath;
        
        const arrow = document.createElement('span');
        arrow.className = 'folder-arrow';
        arrow.textContent = isExpanded ? '▼ ' : '▶ ';
        arrow.style.cssText = 'display:inline-block;width:15px;cursor:pointer;user-select:none;';
        
        const icon = document.createElement('span');
        icon.textContent = '📁 ';
        
        const name = document.createElement('span');
        name.textContent = key;
        name.style.color = '#667eea';
        
        folderItem.appendChild(arrow);
        folderItem.appendChild(icon);
        folderItem.appendChild(name);
        container.appendChild(folderItem);
        
        folderItem.onclick = (e) => {
          e.stopPropagation();
          
          if (expandedFolders.has(folderPath)) {
            expandedFolders.delete(folderPath);
          } else {
            expandedFolders.add(folderPath);
          }
          
          document.querySelectorAll('.folder-item').forEach(f => f.classList.remove('selected'));
          folderItem.classList.add('selected');
          currentFolder = folderPath;
          
          buildFileTree();
        };
        
        if (isExpanded) {
          renderTree(node[key], container, level + 1);
        }
      });
      
      if (node._files) {
        node._files.sort().forEach(filePath => {
          const fileName = filePath.split('/').pop();
          const fileItem = document.createElement('div');
          fileItem.className = 'file-item';
          fileItem.style.paddingLeft = `${level * 15 + 20}px`;
          fileItem.dataset.file = filePath;
          
          const fileIcon = document.createElement('span');
          fileIcon.textContent = '📄 ';
          
          const nameSpan = document.createElement('span');
          nameSpan.textContent = fileName;
          
          fileItem.appendChild(fileIcon);
          fileItem.appendChild(nameSpan);
          fileItem.onclick = (e) => {
            e.stopPropagation();
            switchFile(filePath);
          };
          container.appendChild(fileItem);
        });
      }
    }
    
    renderTree(tree, fileTree);
  }

  function getAllJavaClasses() {
    const classes = [];
    Object.keys(files).forEach(filePath => {
      if (!filePath.endsWith('.java')) return;
      
      const content = files[filePath];
      const packageMatch = content.match(/package\s+([\w.]+)/);
      const classMatch = content.match(/(?:public\s+)?class\s+(\w+)/);
      
      if (classMatch) {
        const className = classMatch[1];
        const fullName = packageMatch ? `${packageMatch[1]}.${className}` : className;
        classes.push({
          className,
          fullName,
          filePath,
          packageName: packageMatch ? packageMatch[1] : ''
        });
      }
    });
    return classes;
  }

  function autoAddImports() {
    if (!currentFile.endsWith('.java')) return;
    
    const content = editor.getValue();
    const packageMatch = content.match(/package\s+([\w.]+)/);
    const currentPackage = packageMatch ? packageMatch[1] : '';
    
    const existingImports = new Set();
    content.match(/import\s+([\w.]+);/g)?.forEach(imp => {
      existingImports.add(imp.replace(/import\s+|;/g, ''));
    });
    
    const classReferences = new Set();
    const classPattern = /\b([A-Z][A-Za-z0-9]*)\b/g;
    let match;
    while ((match = classPattern.exec(content)) !== null) {
      classReferences.add(match[1]);
    }
    
    const availableClasses = getAllJavaClasses();
    
    const missingImports = [];
    classReferences.forEach(className => {
      const classInfo = availableClasses.find(c => c.className === className);
      if (classInfo && classInfo.packageName !== currentPackage && !existingImports.has(classInfo.fullName)) {
        missingImports.push(classInfo.fullName);
      }
    });
    
    if (missingImports.length === 0) {
      alert('✅ No missing imports found!');
      return;
    }
    
    showImportSuggestions(missingImports);
  }

  function showImportSuggestions(imports) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:9999';
    
    const dialog = document.createElement('div');
    dialog.style.cssText = 'background:#2d2d30;padding:30px;border-radius:8px;min-width:500px;max-width:600px;color:#fff;max-height:80vh;overflow:auto';
    
    dialog.innerHTML = `
      <h3 style="margin-bottom:20px">💡 Add Missing Imports?</h3>
      <p style="margin-bottom:15px;color:#ccc">The following classes are used but not imported:</p>
      <div style="background:#1e1e1e;padding:15px;border-radius:6px;margin-bottom:20px;font-family:monospace;font-size:13px">
        ${imports.map(imp => `<div style="padding:5px 0;color:#4ec9b0">import ${imp};</div>`).join('')}
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button id="cancel-imports" style="padding:8px 16px;background:#3e3e42;border:none;color:#fff;border-radius:4px;cursor:pointer">Cancel</button>
        <button id="add-imports" style="padding:8px 16px;background:#667eea;border:none;color:#fff;border-radius:4px;cursor:pointer">Add All</button>
      </div>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    
    dialog.querySelector('#cancel-imports').onclick = () => overlay.remove();
    dialog.querySelector('#add-imports').onclick = () => {
      addImportsToCode(imports);
      overlay.remove();
    };
  }

  function addImportsToCode(imports) {
    const content = editor.getValue();
    const lines = content.split('\n');
    
    let insertIndex = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith('package ')) {
        insertIndex = i + 1;
        break;
      }
    }
    
    while (insertIndex < lines.length && lines[insertIndex].trim() === '') {
      insertIndex++;
    }
    
    const importStatements = imports.map(imp => `import ${imp};`);
    lines.splice(insertIndex, 0, ...importStatements, '');
    
    editor.setValue(lines.join('\n'));
    files[currentFile] = editor.getValue();
  }

  function loadEditor() {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js';
    s.onload = () => {
      require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' } });
      require(['vs/editor/editor.main'], () => {
        editor = monaco.editor.create(document.getElementById('monaco-editor'), {
          value: files[currentFile] || '',
          language: getLanguage(currentFile),
          theme: 'vs-dark',
          automaticLayout: true,
          fontSize: 14
        });
        
        editor.onDidChangeModelContent(() => {
          files[currentFile] = editor.getValue();
          window.electronAPI.invoke('file:save', { fileName: currentFile, content: files[currentFile] });
        });
        
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyO, () => {
          autoAddImports();
        });
        
        switchFile(currentFile);
      });
    };
    document.head.appendChild(s);
  }

  function getLanguage(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const langMap = { 
      java: 'java', js: 'javascript', ts: 'typescript', py: 'python', 
      md: 'markdown', html: 'html', css: 'css', json: 'json',
      xml: 'xml', properties: 'properties', yml: 'yaml', yaml: 'yaml'
    };
    return langMap[ext] || 'plaintext';
  }

  function setupUI() {
    document.getElementById('new-file-btn').onclick = () => showNewFileDialog();
    document.getElementById('submit-exam-btn').onclick = () => showSubmitDialog();
    
    const sidebar = document.querySelector('.sidebar');
    const importBtn = document.createElement('button');
    importBtn.className = 'btn btn-secondary btn-sm';
    importBtn.textContent = '📦 Organize Imports';
    importBtn.style.marginTop = '5px';
    importBtn.onclick = autoAddImports;
    sidebar.appendChild(importBtn);
  }

  function showNewFileDialog() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:9999';
    
    const dialog = document.createElement('div');
    dialog.style.cssText = 'background:#2d2d30;padding:30px;border-radius:8px;min-width:500px;color:#fff';
    
    const suggestedPath = currentFolder ? `${currentFolder}/` : '';
    
    dialog.innerHTML = `
      <h3 style="margin-bottom:20px">Create New File</h3>
      <div style="margin-bottom:10px;color:#888;font-size:12px">
        ${currentFolder ? `📁 Creating in: ${currentFolder}/` : '💡 Tip: Click on a folder first to select it'}
      </div>
      <input type="text" id="new-file-name" placeholder="e.g., BookController.java" 
        value="${suggestedPath}"
        style="width:100%;padding:10px;margin-bottom:15px;background:#1e1e1e;border:1px solid #3e3e42;color:#fff;border-radius:4px;font-family:monospace">
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button id="cancel-new-file" style="padding:8px 16px;background:#3e3e42;border:none;color:#fff;border-radius:4px;cursor:pointer">Cancel</button>
        <button id="create-new-file" style="padding:8px 16px;background:#667eea;border:none;color:#fff;border-radius:4px;cursor:pointer">Create</button>
      </div>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    
    const input = dialog.querySelector('#new-file-name');
    input.focus();
    input.setSelectionRange(suggestedPath.length, suggestedPath.length);
    
    dialog.querySelector('#cancel-new-file').onclick = () => overlay.remove();
    
    const createFile = () => {
      let fullPath = input.value.trim();
      
      if (!fullPath) {
        alert('Please enter a file name');
        return;
      }
      
      if (!fullPath.includes('/') && currentFolder) {
        fullPath = `${currentFolder}/${fullPath}`;
      }
      
      if (files[fullPath]) {
        alert('File already exists!');
        return;
      }
      
      let template = '';
      const fileName = fullPath.split('/').pop();
      
      if (fileName.endsWith('.java')) {
        const className = fileName.replace('.java', '');
        const parts = fullPath.split('/');
        
        let packageName = 'com.example';
        const javaIndex = parts.indexOf('java');
        if (javaIndex !== -1 && javaIndex < parts.length - 1) {
          packageName = parts.slice(javaIndex + 1, -1).join('.');
        }
        
        template = `package ${packageName};\n\npublic class ${className} {\n    \n}\n`;
      } else if (fileName.endsWith('.properties')) {
        template = '# Application Properties\n';
      } else if (fileName.endsWith('.xml')) {
        template = '<?xml version="1.0" encoding="UTF-8"?>\n';
      }
      
      files[fullPath] = template;
      
      const parts = fullPath.split('/');
      for (let i = 0; i < parts.length - 1; i++) {
        expandedFolders.add(parts.slice(0, i + 1).join('/'));
      }
      
      buildFileTree();
      switchFile(fullPath);
      addTab(fullPath);
      overlay.remove();
    };
    
    dialog.querySelector('#create-new-file').onclick = createFile;
    input.onkeypress = (e) => { if (e.key === 'Enter') createFile(); };
  }

  function showSubmitDialog() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:9999';
    
    const dialog = document.createElement('div');
    dialog.style.cssText = 'background:#2d2d30;padding:30px;border-radius:8px;min-width:400px;color:#fff';
    
    const violationWarning = violationCount > 0 ? `
      <div style="background:rgba(255,68,68,0.2);border:1px solid #ff4444;padding:12px;border-radius:6px;margin-bottom:20px">
        <strong style="color:#ff4444">⚠️ ${violationCount} violation(s) recorded</strong>
        <p style="margin:5px 0 0 0;font-size:13px;color:#ccc">These will be visible to your instructor.</p>
      </div>
    ` : '';
    
    dialog.innerHTML = `
      <h3 style="margin-bottom:20px">Submit Exam?</h3>
      ${violationWarning}
      <p style="margin-bottom:20px;color:#ccc">Are you sure you want to submit your exam? This action cannot be undone.</p>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button id="cancel-submit" style="padding:8px 16px;background:#3e3e42;border:none;color:#fff;border-radius:4px;cursor:pointer">Cancel</button>
        <button id="confirm-submit" style="padding:8px 16px;background:#ff4444;border:none;color:#fff;border-radius:4px;cursor:pointer">Submit Exam</button>
      </div>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    
    dialog.querySelector('#cancel-submit').onclick = () => overlay.remove();
    dialog.querySelector('#confirm-submit').onclick = () => {
      overlay.remove();
      submit(false);
    };
  }

  function switchFile(n) {
    currentFile = n;
    if (!files[n]) files[n] = '';
    
    if (editor) {
      editor.setValue(files[n]);
      monaco.editor.setModelLanguage(editor.getModel(), getLanguage(n));
    }
    
    document.querySelectorAll('.file-item').forEach(i => i.classList.remove('active'));
    document.querySelector(`.file-item[data-file="${n}"]`)?.classList.add('active');
    
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    
    const tab = document.querySelector(`.tab[data-file="${n}"]`);
    if (tab) {
      tab.classList.add('active');
    } else {
      addTab(n);
    }
  }

  function addTab(n) {
    const tabs = document.querySelector('.editor-tabs');
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    
    const tab = document.createElement('div');
    tab.className = 'tab active';
    tab.dataset.file = n;
    const displayName = n.split('/').pop();
    tab.innerHTML = `${displayName} <span class="close-tab">×</span>`;
    tab.onclick = (e) => !e.target.classList.contains('close-tab') && switchFile(n);
    tab.querySelector('.close-tab').onclick = (e) => {
      e.stopPropagation();
      tab.remove();
      if (tabs.children.length > 0) tabs.children[0].click();
    };
    tabs.appendChild(tab);
  }

  function startTimer() {
    const end = new Date(examData.endTime);
    setInterval(() => {
      const ms = end - new Date();
      if (ms <= 0) { submit(true); return; }
      const h = ~~(ms/3600000), m = ~~(ms%3600000/60000), s = ~~(ms%60000/1000);
      document.getElementById('timer').textContent = `${h}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
      
      if (ms < 5 * 60 * 1000) {
        document.getElementById('timer').style.color = '#ff4444';
      } else if (ms < 15 * 60 * 1000) {
        document.getElementById('timer').style.color = '#ffaa00';
      }
    }, 1000);
  }

  async function submit(auto) {
    const submitBtn = document.getElementById('submit-exam-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }
    
    try {
      console.log('📤 Creating and uploading submission...');
      const r = await window.electronAPI.invoke('file:createZip');
      
      if (r.success) {
        const msg = `Exam submitted successfully!${auto ? ' (Auto-submitted)' : ''}\n\nSubmission ID: ${r.submissionId || 'N/A'}\nSize: ${(r.size / 1024).toFixed(1)} KB\nStatus: ${r.isLate ? '⚠️ Late Submission' : '✅ On Time'}\nViolations: ${violationCount}\n\nYour submission has been uploaded to the server.`;
        
        showSuccessDialog(msg);
        setTimeout(() => window.close(), 3000);
      } else {
        console.error('❌ Submission failed:', r.message);
        showErrorDialog(`Submission Failed\n\n${r.message || 'Unknown error occurred'}\n\nPlease try again or contact your instructor.`);
        
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Exam';
        }
      }
    } catch (error) {
      console.error('❌ Error during submission:', error);
      showErrorDialog(`Submission Error\n\nAn unexpected error occurred: ${error.message}\n\nPlease try again or contact your instructor.`);
      
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Exam';
      }
    }
  }

  function showErrorDialog(message) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:9999';
    
    const dialog = document.createElement('div');
    dialog.style.cssText = 'background:#2d2d30;padding:40px;border-radius:8px;min-width:400px;max-width:500px;color:#fff;text-align:center;border:2px solid #ff4444';
    dialog.innerHTML = `
      <h2 style="color:#ff4444;margin-bottom:20px">✗ Error</h2>
      <p style="color:#ccc;white-space:pre-line;margin-bottom:30px">${message}</p>
      <button onclick="this.parentElement.parentElement.remove()" style="padding:12px 24px;background:#ff4444;border:none;color:#fff;border-radius:6px;cursor:pointer;font-size:14px;font-weight:600">Close</button>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
  }

  function showSuccessDialog(message) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:9999';
    
    const dialog = document.createElement('div');
    dialog.style.cssText = 'background:#2d2d30;padding:40px;border-radius:8px;min-width:400px;color:#fff;text-align:center';
    dialog.innerHTML = `
      <h2 style="color:#4ec9b0;margin-bottom:20px">✓ Success!</h2>
      <p style="color:#ccc;white-space:pre-line">${message}</p>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
  }

})();