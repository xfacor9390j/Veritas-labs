let user;
let selectedFiles = [];

document.addEventListener('DOMContentLoaded', async () => {
  console.log('Dashboard loaded, electronAPI available:', !!window.electronAPI);
  
  try {
    user = await window.electronAPI.invoke('store:getUser');
    console.log('User loaded:', user);
    
    if (!user) { 
      window.location.href = 'login.html'; 
      return; 
    }
    
    document.getElementById('user-name').textContent = user.fullName;
    document.getElementById('logout-btn').onclick = async () => {
      await window.electronAPI.invoke('auth:logout');
      window.location.href = 'login.html';
    };
    
    if (user.role === 'student') {
      console.log('Setting up student view');
      document.getElementById('student-view').style.display = 'block';
      document.getElementById('join-exam-btn').onclick = async () => {
        const code = document.getElementById('exam-code-input').value.trim().toUpperCase();
        if (code.length === 8) {
          const r = await window.electronAPI.invoke('exam:join', code);
          if (!r.success) alert(r.message);
        } else {
          alert('Exam code must be 8 characters');
        }
      };
    } else if (user.role === 'professor') {
      console.log('Setting up professor view');
      document.getElementById('professor-view').style.display = 'block';
      
      loadExams();
      setupFileUpload();
      
      // Tab switching
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          console.log('Tab clicked:', btn.dataset.tab);
          document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
          document.getElementById(`${btn.dataset.tab}-tab`).classList.add('active');
        });
      });
      
      // Create exam form
      const createForm = document.getElementById('create-exam-form');
      if (createForm) {
        createForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          console.log('Form submitted!');
          
          const startTime = document.getElementById('exam-start').value;
          const endTime = document.getElementById('exam-end').value;
          const durationMinutes = parseInt(document.getElementById('exam-duration').value);
          
          if (!startTime || !endTime) {
            alert('Please select start and end times');
            return;
          }
          
          const examData = {
            title: document.getElementById('exam-title').value,
            description: document.getElementById('exam-description').value,
            startTime: new Date(startTime).toISOString(),
            endTime: new Date(endTime).toISOString(),
            durationMinutes: durationMinutes,
            maxStudents: parseInt(document.getElementById('exam-max-students').value) || 50,
            autoSubmit: true,
            allowLateSubmission: false,
            lateSubmissionPenalty: 0
          };
          
          console.log('Creating exam with data:', examData);
          
          try {
            const r = await window.electronAPI.invoke('exam:create', examData);
            console.log('Create exam response:', r);
            
            if (r.success) {
              const examId = r.data.id;
              
              // Save starter files if any were selected
              if (selectedFiles.length > 0) {
                console.log('Saving starter files...');
                const saveResult = await window.electronAPI.invoke('exam:saveStarterFiles', {
                  examId: examId,
                  files: selectedFiles
                });
                console.log('Starter files saved:', saveResult);
              }
              
              const successDiv = document.getElementById('exam-created');
              successDiv.innerHTML = `
                <strong>Exam created successfully!</strong><br>
                Code: <strong>${r.data.examCode}</strong><br>
                ${selectedFiles.length > 0 ? `Starter files: ${selectedFiles.length} files uploaded<br>` : ''}
                Share this code with your students.
              `;
              successDiv.style.display = 'block';
              
              // Reset form and files
              createForm.reset();
              selectedFiles = [];
              document.getElementById('file-list').style.display = 'none';
              document.querySelector('.upload-placeholder').style.display = 'block';
              
              // Reload exams and switch to My Exams tab
              setTimeout(() => {
                successDiv.style.display = 'none';
                loadExams();
                document.querySelector('.tab-btn[data-tab="my-exams"]').click();
              }, 5000);
            } else {
              alert('Failed to create exam: ' + (r.message || 'Unknown error'));
            }
          } catch (error) {
            console.error('Error creating exam:', error);
            alert('Error creating exam: ' + error.message);
          }
        });
      }
    }
  } catch (error) {
    console.error('Error initializing dashboard:', error);
    alert('Error loading dashboard: ' + error.message);
  }
});

function setupFileUpload() {
  const uploadArea = document.getElementById('file-upload-area');
  const fileInput = document.getElementById('starter-files');
  const fileList = document.getElementById('file-list');
  
  // Click to open file picker
  uploadArea.onclick = () => fileInput.click();
  
  // Handle file selection
  fileInput.onchange = async (e) => {
    const files = Array.from(e.target.files);
    console.log('Files selected:', files.length);
    
    if (files.length === 0) return;
    
    selectedFiles = [];
    
    // Read all files
    for (const file of files) {
      const content = await readFileAsText(file);
      selectedFiles.push({
        relativePath: file.webkitRelativePath || file.name,
        content: content
      });
    }
    
    console.log('Processed files:', selectedFiles.length);
    
    // Display file list
    document.querySelector('.upload-placeholder').style.display = 'none';
    fileList.style.display = 'block';
    fileList.innerHTML = `
      <div style="margin-bottom:10px;font-weight:600;color:#667eea">
        📁 ${selectedFiles.length} files selected
      </div>
      ${selectedFiles.slice(0, 10).map(f => `
        <div class="file-item-upload">${f.relativePath}</div>
      `).join('')}
      ${selectedFiles.length > 10 ? `<div style="padding:5px 0;color:#888;font-size:12px">... and ${selectedFiles.length - 10} more files</div>` : ''}
      <button type="button" onclick="clearFiles()" style="margin-top:10px;padding:6px 12px;background:#ff4444;color:white;border:none;border-radius:4px;cursor:pointer">Clear Files</button>
    `;
  };
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

window.clearFiles = () => {
  selectedFiles = [];
  document.getElementById('starter-files').value = '';
  document.getElementById('file-list').style.display = 'none';
  document.querySelector('.upload-placeholder').style.display = 'block';
};

// ============================================
// ONLY FIX: Change r.data.exams to r.data
// ============================================
async function loadExams() {
  console.log('Loading exams...');
  try {
    const r = await window.electronAPI.invoke('exam:getMyExams');
    console.log('Load exams response:', r);
    
    const list = document.getElementById('exams-list');
    
    // FIXED: Changed from r.data.exams to r.data
    if (r.success && r.data && r.data.length) {
      list.innerHTML = r.data.map(e => `
        <div class="exam-card">
          <h3>${e.title}</h3>
          <p>${e.description || 'No description'}</p>
          <div class="exam-details">
            <span class="exam-code-badge">Code: ${e.examCode}</span>
            <span class="exam-status ${e.status}">${e.status}</span>
          </div>
          <div class="exam-meta">
            <span>📅 ${new Date(e.startTime).toLocaleString()}</span>
            <span>⏱️ ${e.durationMinutes} min</span>
          </div>
        </div>
      `).join('');
    } else {
      list.innerHTML = '<p>No exams yet. Create your first exam!</p>';
    }
  } catch (error) {
    console.error('Error loading exams:', error);
    document.getElementById('exams-list').innerHTML = '<p class="error">Error loading exams</p>';
  }
}