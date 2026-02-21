import React, { useState, useEffect } from 'react';
import { Download, Eye, Search, Calendar, User, FileText, Archive, ChevronDown, ChevronRight, X } from 'lucide-react';
import { api } from '../utils/mockAPI';

const ProfessorSubmissionsDashboard = ({ user, onLogout }) => {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [fileViewerOpen, setFileViewerOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedFiles, setExpandedFiles] = useState(new Set());

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExam) {
      fetchSubmissions(selectedExam.id);
    }
  }, [selectedExam]);

  const fetchExams = async () => {
    try {
      const response = await api.getExams();
      if (response.success) {
        setExams(response.data);
      } else {
        console.error('Failed to fetch exams:', response.message);
      }
    } catch (error) {
      console.error('Error fetching exams:', error);
    }
  };

  const fetchSubmissions = async (examId) => {
    try {
      const response = await api.getSubmissions(examId);
      if (response.success) {
        setSubmissions(response.data);
      } else {
        console.error('Failed to fetch submissions:', response.message);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const downloadSubmission = async (submissionId) => {
    try {
      await api.downloadSubmission(submissionId);
    } catch (error) {
      console.error('Error downloading submission:', error);
    }
  };

  const viewFile = async (submission, filePath) => {
    try {
      const response = await api.viewFile(submission.id, filePath);
      if (response.success) {
        setCurrentFile({ path: filePath, content: response.content });
        setFileViewerOpen(true);
      } else {
        console.error('Failed to view file:', response.message);
        alert('Failed to load file: ' + response.message);
      }
    } catch (error) {
      console.error('Error viewing file:', error);
    }
  };

  const toggleFolder = (path) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFiles(newExpanded);
  };

  const buildFileTree = (files) => {
    const tree = {};
    files.forEach(filePath => {
      const parts = filePath.split('/');
      let current = tree;
      parts.forEach((part, index) => {
        if (index === parts.length - 1) {
          if (!current._files) current._files = [];
          current._files.push(filePath);
        } else {
          if (!current[part]) {
            current[part] = { _path: parts.slice(0, index + 1).join('/') };
          }
          current = current[part];
        }
      });
    });
    return tree;
  };

  const renderFileTree = (node, level = 0) => {
    const entries = Object.keys(node).filter(k => k !== '_files' && k !== '_path').sort();
    
    return (
      <>
        {entries.map(key => {
          const folderPath = node[key]._path;
          const isExpanded = expandedFiles.has(folderPath);
          
          return (
            <div key={folderPath}>
              <div
                onClick={() => toggleFolder(folderPath)}
                className="file-tree-folder"
                style={{ paddingLeft: `${level * 20 + 12}px` }}
              >
                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <span>📁 {key}</span>
              </div>
              {isExpanded && renderFileTree(node[key], level + 1)}
            </div>
          );
        })}
        {node._files && node._files.map(filePath => {
          const fileName = filePath.split('/').pop();
          return (
            <div
              key={filePath}
              onClick={() => viewFile(selectedSubmission, filePath)}
              className="file-tree-file"
              style={{ paddingLeft: `${level * 20 + 32}px` }}
            >
              <FileText size={16} />
              <span>{fileName}</span>
            </div>
          );
        })}
      </>
    );
  };

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = sub.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sub.studentEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || sub.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Submissions</h1>
          <p>Review and manage exam submissions from your students</p>
        </div>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#fff' }}>
                {user.name}
              </div>
              <div style={{ fontSize: '13px', color: '#a5a3bb' }}>
                {user.email}
              </div>
            </div>
            <button
              onClick={onLogout}
              style={{
                padding: '10px 20px',
                background: 'rgba(255, 68, 68, 0.2)',
                border: '1px solid rgba(255, 68, 68, 0.3)',
                borderRadius: '12px',
                color: '#ff4444',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(255, 68, 68, 0.3)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = 'rgba(255, 68, 68, 0.2)';
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>

      <div className="dashboard-content">
        {/* Exams Sidebar */}
        <div className="exams-sidebar">
          <h2>Your Exams</h2>
          {exams.length === 0 ? (
            <div className="empty-state">
              <p>No exams found</p>
            </div>
          ) : (
            exams.map(exam => (
              <div
                key={exam.id}
                className={`exam-card ${selectedExam?.id === exam.id ? 'selected' : ''}`}
                onClick={() => setSelectedExam(exam)}
              >
                <h3>{exam.title}</h3>
                <p style={{ fontSize: '13px', color: '#b5b3c8', marginTop: '4px' }}>
                  {exam.description}
                </p>
                <div className="exam-card-meta">
                  <span>
                    <Calendar size={14} />
                    {new Date(exam.startTime || exam.start_time).toLocaleDateString()}
                  </span>
                  <span>
                    <User size={14} />
                    {exam.submissionsCount || 0} submissions
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Submissions Main Area */}
        <div className="submissions-main">
          {!selectedExam ? (
            <div className="empty-state">
              <Archive className="empty-state-icon" size={80} />
              <h3>Select an exam</h3>
              <p>Choose an exam from the sidebar to view submissions</p>
            </div>
          ) : (
            <>
              <div className="submissions-header">
                <h2>{selectedExam.title}</h2>
                <div className="submissions-controls">
                  <div className="search-box">
                    <Search size={18} />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <select
                    className="filter-select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="submitted">Submitted</option>
                    <option value="late">Late</option>
                    <option value="graded">Graded</option>
                  </select>
                </div>
              </div>

              <div className="submissions-grid">
                {filteredSubmissions.length === 0 ? (
                  <div className="empty-state">
                    <FileText className="empty-state-icon" size={80} />
                    <h3>No submissions yet</h3>
                    <p>Submissions will appear here once students submit their work</p>
                  </div>
                ) : (
                  filteredSubmissions.map(submission => (
                    <div
                      key={submission.id}
                      className={`submission-card ${selectedSubmission?.id === submission.id ? 'selected' : ''}`}
                      onClick={() => setSelectedSubmission(submission)}
                    >
                      <div className="submission-info">
                        <h3>{submission.studentName || submission.student_name}</h3>
                        <p style={{ fontSize: '14px', color: '#b5b3c8' }}>
                          {submission.studentEmail || submission.student_email}
                        </p>
                        <div className="submission-meta">
                          <span>
                            <Calendar size={14} />
                            {new Date(submission.submittedAt || submission.submitted_at).toLocaleString()}
                          </span>
                          <span className={`status-badge ${submission.status}`}>
                            {submission.status}
                          </span>
                        </div>
                      </div>
                      <div className="submission-actions">
                        <button
                          className="icon-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSubmission(submission);
                            setFileViewerOpen(true);
                          }}
                          title="View files"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          className="icon-button primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadSubmission(submission.id);
                          }}
                          title="Download submission"
                        >
                          <Download size={18} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* File Viewer Modal */}
      {fileViewerOpen && selectedSubmission && (
        <div className="file-viewer-overlay" onClick={() => setFileViewerOpen(false)}>
          <div className="file-viewer" onClick={(e) => e.stopPropagation()}>
            <div className="file-tree-panel">
              <h3>Files</h3>
              {selectedSubmission.files && renderFileTree(buildFileTree(selectedSubmission.files))}
            </div>
            <div className="file-content-panel">
              <div className="file-viewer-header">
                <h3>{currentFile?.path || 'Select a file'}</h3>
                <button className="close-button" onClick={() => setFileViewerOpen(false)}>
                  <X size={20} />
                </button>
              </div>
              {currentFile ? (
                <div className="code-viewer">
                  {currentFile.content}
                </div>
              ) : (
                <div className="empty-state">
                  <FileText className="empty-state-icon" size={60} />
                  <h3>Select a file to view</h3>
                  <p>Click on any file in the tree to preview its contents</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessorSubmissionsDashboard;
