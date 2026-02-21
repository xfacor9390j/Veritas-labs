const MonitoringModel = require('../models/monitoring.model');

class MonitoringController {
  static async logEvent(req, res) {
    try {
      const { examId, eventType, eventData, severity } = req.body;
      const studentId = req.user.userId;

      const event = await MonitoringModel.logEvent({
        examId,
        studentId,
        eventType,
        eventData,
        severity
      });

      console.log(`⚠️  Monitoring Event: ${eventType} by student ${studentId} in exam ${examId}`);

      res.status(201).json({
        success: true,
        message: 'Event logged',
        data: event
      });
    } catch (error) {
      console.error('Error logging event:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to log event'
      });
    }
  }

  static async getExamEvents(req, res) {
    try {
      const { examId } = req.params;
      const events = await MonitoringModel.getEventsByExam(examId);

      res.json({
        success: true,
        data: { events, count: events.length }
      });
    } catch (error) {
      console.error('Error fetching events:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch events'
      });
    }
  }

  static async getStudentEvents(req, res) {
    try {
      const { examId, studentId } = req.params;
      const events = await MonitoringModel.getEventsByStudent(examId, studentId);

      res.json({
        success: true,
        data: { events, count: events.length }
      });
    } catch (error) {
      console.error('Error fetching student events:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch student events'
      });
    }
  }

  static async getViolationsSummary(req, res) {
    try {
      const { examId } = req.params;
      const summary = await MonitoringModel.getViolationsSummary(examId);

      res.json({
        success: true,
        data: { summary, count: summary.length }
      });
    } catch (error) {
      console.error('Error fetching violations summary:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch violations summary'
      });
    }
  }

  static async getFlaggedStudents(req, res) {
    try {
      const { examId } = req.params;
      const threshold = req.query.threshold || 5;
      
      const flagged = await MonitoringModel.getFlaggedStudents(examId, threshold);

      res.json({
        success: true,
        data: { flaggedStudents: flagged, count: flagged.length }
      });
    } catch (error) {
      console.error('Error fetching flagged students:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch flagged students'
      });
    }
  }
}

module.exports = MonitoringController;
