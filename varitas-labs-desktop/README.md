# Varitas Labs Desktop Application

Secure code examination platform built with Electron.js and Monaco Editor.

## 🚀 Features

### For Students:
- ✅ Join exams with unique codes
- ✅ Monaco Editor for coding (VS Code-like experience)
- ✅ Multi-file project support
- ✅ Auto-save functionality
- ✅ Real-time exam timer
- ✅ Automatic submission on time expiry
- ✅ Tab switch detection
- ✅ Copy-paste monitoring

### For Professors:
- ✅ Create exams with custom settings
- ✅ Generate unique exam codes
- ✅ View all created exams
- ✅ Track exam statistics
- ✅ Monitor student activity

## 📦 Installation

### Prerequisites
- Node.js 18+ installed
- Backend services running (API Gateway, Auth, Exam services)

### Setup

1. **Install dependencies:**
```bash
cd varitas-labs-desktop
npm install
```

2. **Configure API endpoint (optional):**

By default, the app connects to `http://localhost:3000/api`. To change this, set the `API_URL` environment variable:

```bash
# Mac/Linux
export API_URL=http://your-api-url:3000/api

# Windows
set API_URL=http://your-api-url:3000/api
```

3. **Run in development mode:**
```bash
npm start
```

Or with auto-reload:
```bash
npm run dev
```

## 🏗️ Building for Production

### Build for your platform:

**macOS:**
```bash
npm run build:mac
```

**Windows:**
```bash
npm run build:win
```

**Linux:**
```bash
npm run build:linux
```

Built applications will be in the `dist/` folder.

## 📖 Usage Guide

### For Students

1. **Login:**
   - Open the application
   - Enter your email and password
   - Click "Login"

2. **Join an Exam:**
   - Enter the 8-character exam code provided by your professor
   - Click "Join Exam"

3. **Take the Exam:**
   - Read instructions in the right panel
   - Create/edit files in the Monaco Editor
   - Files auto-save as you type
   - Monitor remaining time in the top-right corner
   - Click "Submit Exam" when done (or it auto-submits at time expiry)

4. **Important Notes:**
   - Don't switch tabs during the exam (monitored)
   - Don't copy/paste code (monitored)
   - Don't minimize the window (monitored)
   - All actions are logged for integrity

### For Professors

1. **Login:**
   - Open the application
   - Enter your email and password
   - Click "Login"

2. **Create an Exam:**
   - Click "Create Exam" tab
   - Fill in exam details:
     - Title (e.g., "Spring Boot Midterm")
     - Description
     - Start/End time
     - Duration in minutes
     - Max students
   - Click "Create Exam"
   - **Copy the generated exam code** and share with students

3. **View Your Exams:**
   - Click "My Exams" tab
   - See all exams you've created
   - View exam codes and status

## 🔒 Security Features

### Anti-Cheating Mechanisms:
1. **Tab Switch Detection** - Logs when student switches tabs
2. **Window Blur Detection** - Logs when window loses focus
3. **Copy Detection** - Logs copy attempts
4. **Paste Detection** - Logs paste attempts
5. **Fullscreen Monitoring** - Logs fullscreen exit
6. **Network Monitoring** - Logs network changes

All events are sent to the backend monitoring service in real-time.

## 🛠️ Development

### Project Structure:
```
varitas-labs-desktop/
├── main.js                 # Electron main process
├── package.json
├── src/
│   ├── pages/
│   │   ├── login.html     # Login/Register page
│   │   ├── dashboard.html # Student/Professor dashboard
│   │   └── exam.html      # Exam taking interface
│   ├── scripts/
│   │   ├── login.js       # Login logic
│   │   ├── dashboard.js   # Dashboard logic
│   │   └── exam.js        # Exam logic + Monaco integration
│   └── styles/
│       └── main.css       # Styling
└── assets/
    └── icon.png           # App icon
```

### IPC Channels:

**Authentication:**
- `auth:login` - Login user
- `auth:register` - Register new user
- `auth:logout` - Logout user
- `store:getUser` - Get current user data

**Exams:**
- `exam:join` - Join exam with code
- `exam:create` - Create new exam (professor)
- `exam:getMyExams` - Get user's exams

**Files:**
- `file:save` - Save file locally
- `file:createZip` - Create submission ZIP

**Monitoring:**
- `monitoring:logEvent` - Log monitoring event

## 🎨 Customization

### Change Theme:

Edit Monaco Editor theme in `src/scripts/exam.js`:

```javascript
editor = monaco.editor.create(document.getElementById('monaco-editor'), {
    // ...
    theme: 'vs-dark', // Change to 'vs-light' or 'hc-black'
    // ...
});
```

### Modify Kiosk Mode:

For production, enable kiosk mode in `main.js`:

```javascript
examWindow = new BrowserWindow({
    // ...
    kiosk: true, // Change to true for production
    // ...
});
```

## 🐛 Troubleshooting

### App won't start:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### Can't connect to backend:
- Ensure backend services are running
- Check API_URL is correct
- Verify network connectivity
- Check browser console for errors (View > Toggle Developer Tools)

### Monaco Editor not loading:
- Check internet connection (CDN required)
- Clear app cache: Close app, delete userData folder
- Check console for errors

### Build fails:
```bash
# Install electron-builder globally
npm install -g electron-builder

# Try building again
npm run build:mac  # or build:win, build:linux
```

## 📝 Todo / Future Features

- [ ] Upload Spring Boot starter files
- [ ] File Service integration
- [ ] Submission Service integration  
- [ ] Real-time collaboration
- [ ] Code execution/testing
- [ ] Plagiarism detection
- [ ] Screen recording (optional)
- [ ] Offline mode
- [ ] Dark/Light theme toggle

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📧 Support

For issues or questions:
- Create an issue on GitHub
- Email: support@varitaslabs.com

## 📜 License

MIT License - see LICENSE file for details

---

**Made with ❤️ by the Varitas Labs Team**
- Abhinay Jetti
- Sriram Kolluri  
- Sathvik Reddy Aileni
- Muzakeer Ahmed
