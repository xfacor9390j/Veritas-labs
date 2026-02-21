# Professor Submissions Dashboard

A beautiful, modern React dashboard for professors to view and manage exam submissions.

## 🎨 Features

- ✨ Beautiful, elegant UI with glassmorphism design
- 📊 View all your exams and their submissions
- 🔍 Search and filter submissions
- 👁️ Preview student code files inline
- 📥 Download submissions (mock functionality for demo)
- 🎯 Responsive and animated interface

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3001`

### Build for Production

```bash
npm run build
```

## 📁 Project Structure

```
professor-dashboard/
├── src/
│   ├── components/
│   │   └── ProfessorSubmissionsDashboard.jsx  # Main dashboard component
│   ├── utils/
│   │   └── mockAPI.js                         # Mock API with sample data
│   ├── styles/
│   │   └── index.css                          # All CSS styles
│   ├── App.jsx                                # App wrapper
│   └── main.jsx                               # React entry point
├── public/                                     # Static assets
├── index.html                                  # HTML entry point
├── package.json                                # Dependencies
├── vite.config.js                              # Vite configuration
└── README.md                                   # This file
```

## 🔧 How It Works

### Mock Data
The app currently uses mock data from `src/utils/mockAPI.js` to demonstrate functionality:
- 3 sample exams
- Multiple submissions per exam
- Sample Java code files

### Replace with Real API
To connect to your actual backend, update `src/utils/mockAPI.js`:

```javascript
// Replace mockAPI functions with actual API calls
export const api = {
  getExams: async () => {
    const response = await fetch('http://your-backend/api/exams');
    return response.json();
  },
  // ... other methods
};
```

### For Electron Integration
To integrate with your Electron app:

1. Copy `src/components/ProfessorSubmissionsDashboard.jsx` to your Electron app
2. Update the API calls to use `window.electronAPI.invoke()`
3. Add the handlers from `submission-handlers.js` to your Electron `main.js`

## 🎯 Key Components

### ProfessorSubmissionsDashboard
Main component that handles:
- Exam selection
- Submission listing
- File viewing
- Search and filtering

### Mock API
Simulates backend responses with:
- `getExams()` - Returns list of exams
- `getSubmissions(examId)` - Returns submissions for an exam
- `viewFile(submissionId, filePath)` - Returns file content
- `downloadSubmission(submissionId)` - Simulates download

## 🎨 Design System

### Colors
- Primary: `#7873f5` (Purple)
- Secondary: `#ff6ec4` (Pink)
- Background: Dark gradient (`#0f0c29` → `#302b63` → `#24243e`)
- Text: `#e8e6f0`

### Typography
- Headings: Playfair Display (Serif)
- Body: Manrope (Sans-serif)

### Effects
- Glassmorphism with backdrop blur
- Smooth transitions and animations
- Gradient accents
- Hover effects

## 📝 To-Do for Production

- [ ] Connect to real backend API
- [ ] Add authentication
- [ ] Implement actual file download
- [ ] Add grading functionality
- [ ] Add export to CSV/Excel
- [ ] Add email notifications
- [ ] Add bulk download
- [ ] Add submission statistics

## 🤝 Contributing

This is a demo/starter template. Feel free to customize and extend!

## 📄 License

MIT
