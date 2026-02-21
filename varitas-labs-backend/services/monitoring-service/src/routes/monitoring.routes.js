const express = require('express');
const MonitoringController = require('../controllers/monitoring.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Log monitoring event (students during exam)
router.post('/event', authenticate, MonitoringController.logEvent);

// Get all events for an exam (professors only)
router.get('/exam/:examId/events', authenticate, authorize('professor', 'admin'), MonitoringController.getExamEvents);

// Get events for specific student in exam (professors only)
router.get('/exam/:examId/student/:studentId', authenticate, authorize('professor', 'admin'), MonitoringController.getStudentEvents);

// Get violations summary (professors only)
router.get('/exam/:examId/summary', authenticate, authorize('professor', 'admin'), MonitoringController.getViolationsSummary);

// Get flagged students (professors only)
router.get('/exam/:examId/flagged', authenticate, authorize('professor', 'admin'), MonitoringController.getFlaggedStudents);

module.exports = router;
