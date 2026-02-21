// Real API for backend on port 3002
const API_BASE = 'http://localhost:3002';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken') || '';
};

export const api = {
  /**
   * Get all exams for the logged-in professor
   */
  getExams: async () => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE}/my-exams`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      console.log('📚 Load exams response:', data);
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch exams');
      }
      
      // Backend returns exams in data.data (not data.exams)
      const exams = data.data || [];
      
      // Fetch submission counts for each exam
      const examsWithCounts = await Promise.all(
        exams.map(async (exam) => {
          try {
            const subResponse = await fetch(
              `${API_BASE}/submissions/exam/${exam.id}`,
              {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const subData = await subResponse.json();
            
            return {
              ...exam,
              submissionsCount: subData.success ? subData.data.length : 0
            };
          } catch (err) {
            console.error(`Error fetching submissions for exam ${exam.id}:`, err);
            return { ...exam, submissionsCount: 0 };
          }
        })
      );
      
      return { success: true, data: examsWithCounts };
    } catch (error) {
      console.error('❌ Error fetching exams:', error);
      return { success: false, data: [], message: error.message };
    }
  },

  /**
   * Get all submissions for a specific exam
   */
  getSubmissions: async (examId) => {
    try {
      const token = getAuthToken();
      console.log(`📥 Fetching submissions for exam: ${examId}`);
      
      const response = await fetch(`${API_BASE}/submissions/exam/${examId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      console.log('📥 Submissions response:', data);
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch submissions');
      }
      
      return { success: true, data: data.data };
    } catch (error) {
      console.error('❌ Error fetching submissions:', error);
      return { success: false, data: [], message: error.message };
    }
  },

  /**
   * Download a submission ZIP file
   */
  downloadSubmission: async (submissionId) => {
    try {
      const token = getAuthToken();
      console.log(`📥 Downloading submission: ${submissionId}`);
      
      const downloadUrl = `${API_BASE}/submissions/${submissionId}/download`;
      
      const response = await fetch(downloadUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `submission-${submissionId}.zip`;
      if (contentDisposition) {
        const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        }
      }
      
      // Create blob and trigger download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ Download started for submission:', submissionId);
      return { success: true };
    } catch (error) {
      console.error('❌ Error downloading submission:', error);
      alert('Failed to download submission: ' + error.message);
      return { success: false, message: error.message };
    }
  },

  /**
   * View a specific file from a submission
   */
  viewFile: async (submissionId, filePath) => {
    try {
      const token = getAuthToken();
      console.log(`👁️ Viewing file: ${filePath} from submission: ${submissionId}`);
      
      const response = await fetch(
        `${API_BASE}/submissions/${submissionId}/view-file`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ filePath })
        }
      );
      
      const data = await response.json();
      console.log('👁️ View file response:', data);
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to view file');
      }
      
      return { success: true, content: data.data.content };
    } catch (error) {
      console.error('❌ Error viewing file:', error);
      return { 
        success: false, 
        content: `Error loading file: ${error.message}`,
        message: error.message
      };
    }
  }
};