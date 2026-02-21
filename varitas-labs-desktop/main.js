const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const Store = require('electron-store');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

const store = new Store();
const API_BASE_URL = process.env.API_URL || 'http://localhost:3000/api';

let mainWindow;
let examWindow;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: 'Varitas Labs'
  });

  mainWindow.loadFile('src/pages/login.html');

  // DevTools open for main window (login/dashboard)
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createExamWindow(examData) {
  if (mainWindow) {
    mainWindow.close();
  }

  examWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: true // Keep enabled but we control when it opens
    },
    title: `Varitas Labs - ${examData.title}`,
    fullscreen: false,
    kiosk: false
  });

  examWindow.loadFile('src/pages/exam.html');
  
  // ⚠️ DO NOT auto-open DevTools for exam window
  // examWindow.webContents.openDevTools(); // REMOVED!

  // Block DevTools keyboard shortcuts at the Electron level
  examWindow.webContents.on('before-input-event', (event, input) => {
    // Block F12
    if (input.key === 'F12') {
      event.preventDefault();
      return;
    }
    
    // Block Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
    if ((input.control || input.meta) && input.shift && ['I', 'i', 'J', 'j', 'C', 'c'].includes(input.key)) {
      event.preventDefault();
      return;
    }
    
    // Block Ctrl+U (view source)
    if ((input.control || input.meta) && (input.key === 'U' || input.key === 'u')) {
      event.preventDefault();
      return;
    }
  });

  examWindow.on('close', (event) => {
    const choice = dialog.showMessageBoxSync(examWindow, {
      type: 'question',
      buttons: ['Cancel', 'Exit Exam'],
      title: 'Confirm',
      message: 'Are you sure you want to exit the exam? All progress will be saved but you may not be able to rejoin.'
    });
    if (choice === 0) event.preventDefault();
  });

  examWindow.on('closed', () => {
    examWindow = null;
    createMainWindow();
  });

  examWindow.webContents.on('did-finish-load', () => {
    console.log('Sending exam data:', examData);
    examWindow.webContents.send('exam-data', examData);
  });
}

// =====================================================
// SECRET DEVTOOLS TOGGLE (for debugging)
// Triggered by Ctrl+Shift+Alt+D from exam.js
// =====================================================
ipcMain.handle('dev:toggleDevTools', async () => {
  if (examWindow) {
    if (examWindow.webContents.isDevToolsOpened()) {
      examWindow.webContents.closeDevTools();
      console.log('🔧 DevTools closed');
    } else {
      examWindow.webContents.openDevTools();
      console.log('🔧 DevTools opened');
    }
    return { success: true };
  }
  return { success: false };
});

// IPC Handlers
ipcMain.handle('auth:login', async (event, { email, password }) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
    if (response.data.success) {
      store.set('authToken', response.data.data.token);
      store.set('user', response.data.data.user);
      return { success: true, data: response.data.data };
    }
    return { success: false, message: response.data.message };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Login failed' };
  }
});

ipcMain.handle('auth:register', async (event, userData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, userData);
    return response.data;
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Registration failed' };
  }
});

ipcMain.handle('exam:join', async (event, examCode) => {
  try {
    const token = store.get('authToken');
    const response = await axios.post(`${API_BASE_URL}/exams/join`, { examCode }, 
      { headers: { Authorization: `Bearer ${token}` } });
    if (response.data.success) {
      const examData = response.data.data;
      store.set('currentExamData', examData);
      console.log('✅ Exam data stored for submission:', {
        examId: examData.examId || examData.id,
        title: examData.title
      });
      
      createExamWindow(examData);
      return { success: true };
    }
    return { success: false, message: response.data.message };
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Failed to join exam' };
  }
});

ipcMain.handle('exam:create', async (event, examData) => {
  try {
    const token = store.get('authToken');
    const response = await axios.post(`${API_BASE_URL}/exams`, examData,
      { headers: { Authorization: `Bearer ${token}` } });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Failed to create exam' };
  }
});

ipcMain.handle('exam:getMyExams', async () => {
  try {
    const token = store.get('authToken');
    const response = await axios.get(`${API_BASE_URL}/exams/my-exams`,
      { headers: { Authorization: `Bearer ${token}` } });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Failed to fetch exams' };
  }
});

ipcMain.handle('exam:getQuestions', async (event, examId) => {
  try {
    const token = store.get('authToken');
    console.log(`📚 Fetching questions for exam: ${examId}`);
    console.log(`📍 API URL: ${API_BASE_URL}/exams/${examId}/questions`);
    
    const response = await axios.get(
      `${API_BASE_URL}/exams/${examId}/questions`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log(`✅ Loaded ${response.data.data?.length || 0} questions for exam ${examId}`);
    return { success: true, data: response.data.data };
  } catch (error) {
    console.error('❌ Error loading questions:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return { success: false, message: error.response?.data?.message || 'Failed to load questions' };
  }
});

ipcMain.handle('exam:saveStarterFiles', async (event, { examId, files }) => {
  try {
    const examFolder = path.join(app.getPath('userData'), 'exam-starters', examId);
    if (!fs.existsSync(examFolder)) {
      fs.mkdirSync(examFolder, { recursive: true });
    }

    for (const file of files) {
      const filePath = path.join(examFolder, file.relativePath);
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, file.content);
    }

    console.log(`Saved ${files.length} starter files for exam ${examId}`);
    return { success: true, count: files.length };
  } catch (error) {
    console.error('Error saving starter files:', error);
    return { success: false, message: 'Failed to save starter files' };
  }
});

ipcMain.handle('exam:loadStarterFiles', async (event, examId) => {
  try {
    const examFolder = path.join(app.getPath('userData'), 'exam-starters', examId);
    
    if (!fs.existsSync(examFolder)) {
      return { success: true, files: {} };
    }

    const files = {};
    
    function readDir(dir, baseDir = '') {
      const items = fs.readdirSync(dir);
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const relativePath = path.join(baseDir, item);
        
        if (fs.statSync(fullPath).isDirectory()) {
          readDir(fullPath, relativePath);
        } else {
          files[relativePath] = fs.readFileSync(fullPath, 'utf-8');
        }
      }
    }
    
    readDir(examFolder);
    
    console.log(`Loaded ${Object.keys(files).length} starter files for exam ${examId}`);
    return { success: true, files };
  } catch (error) {
    console.error('Error loading starter files:', error);
    return { success: false, message: 'Failed to load starter files' };
  }
});

// Monitoring event handler (for future use)
ipcMain.handle('monitoring:logEvent', async (event, { examId, eventType, eventData, severity }) => {
  try {
    const token = store.get('authToken');
    const response = await axios.post(
      `${API_BASE_URL}/monitoring/event`,
      { examId, eventType, eventData, severity },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log(`🚨 Logged violation: ${eventType} (${severity})`);
    return response.data;
  } catch (error) {
    console.error('Error logging monitoring event:', error);
    return { success: false, message: 'Failed to log event' };
  }
});

ipcMain.handle('file:save', async (event, { fileName, content }) => {
  try {
    const examFolder = path.join(app.getPath('userData'), 'current-exam');
    if (!fs.existsSync(examFolder)) fs.mkdirSync(examFolder, { recursive: true });
    
    const filePath = path.join(examFolder, fileName);
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(filePath, content);
    return { success: true };
  } catch (error) {
    return { success: false, message: 'Failed to save file' };
  }
});

ipcMain.handle('file:createZip', async () => {
  try {
    const archiver = require('archiver');
    const examFolder = path.join(app.getPath('userData'), 'current-exam');
    const outputPath = path.join(app.getPath('userData'), 'submission.zip');
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    return new Promise((resolve) => {
      output.on('close', async () => {
        console.log(`✅ ZIP created: ${archive.pointer()} bytes`);
        
        try {
          const token = store.get('authToken');
          const user = store.get('user');
          const examData = store.get('currentExamData');
          
          if (!token || !user || !examData) {
            console.error('❌ Missing authentication or exam data');
            resolve({ 
              success: false, 
              message: 'Missing authentication or exam data. Please login again.' 
            });
            return;
          }

          console.log('📤 Uploading submission to backend...');
          console.log('🔑 Token exists:', !!token);
          console.log('📝 Exam ID:', examData.examId || examData.id);
          console.log('👤 Student ID:', user.id);
          
          const zipBuffer = fs.readFileSync(outputPath);
          
          const form = new FormData();
          form.append('file', zipBuffer, {
            filename: 'submission.zip',
            contentType: 'application/zip'
          });
          form.append('examId', examData.examId || examData.id);
          form.append('studentId', user.id);
          
          const uploadUrl = 'http://localhost:3002/submissions/upload';
          console.log('📍 Uploading to:', uploadUrl);
          
          const response = await axios.post(
            uploadUrl,
            form,
            {
              headers: {
                ...form.getHeaders(),
                'Authorization': `Bearer ${token}`
              },
              maxContentLength: Infinity,
              maxBodyLength: Infinity
            }
          );
          
          console.log('📡 Response status:', response.status);
          
          if (response.data.success) {
            console.log('✅ Submission uploaded successfully!');
            console.log('📋 Submission ID:', response.data.data.submissionId);
            console.log('⏰ Is Late:', response.data.data.isLate);
            
            fs.unlinkSync(outputPath);
            
            resolve({ 
              success: true, 
              path: outputPath, 
              size: archive.pointer(),
              submissionId: response.data.data.submissionId,
              isLate: response.data.data.isLate
            });
          } else {
            console.error('❌ Upload failed:', response.data.message);
            resolve({ 
              success: false, 
              message: response.data.message || 'Upload failed' 
            });
          }
        } catch (uploadError) {
          console.error('❌ Error uploading submission:', uploadError);
          
          let errorMessage = 'Failed to upload submission';
          if (uploadError.response) {
            errorMessage = uploadError.response.data?.message || uploadError.message;
            console.error('❌ Response status:', uploadError.response.status);
            console.error('❌ Response data:', uploadError.response.data);
          } else if (uploadError.request) {
            errorMessage = 'No response from server. Make sure backend is running on port 3002.';
            console.error('❌ No response received from backend');
          } else {
            errorMessage = uploadError.message;
          }
          
          resolve({ 
            success: false, 
            message: errorMessage
          });
        }
      });
      
      archive.on('error', (err) => {
        console.error('❌ Archive error:', err);
        resolve({ 
          success: false, 
          message: 'Failed to create ZIP: ' + err.message 
        });
      });
      
      archive.pipe(output);
      archive.directory(examFolder, false);
      archive.finalize();
    });
  } catch (error) {
    console.error('❌ Error in createZip:', error);
    return { 
      success: false, 
      message: 'Failed to create ZIP: ' + error.message 
    };
  }
});

ipcMain.handle('store:getUser', () => store.get('user'));

ipcMain.handle('auth:logout', () => {
  store.delete('authToken');
  store.delete('user');
  store.delete('currentExamData');
  if (examWindow) examWindow.close();
  createMainWindow();
  return { success: true };
});

app.on('ready', createMainWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (mainWindow === null) createMainWindow(); });