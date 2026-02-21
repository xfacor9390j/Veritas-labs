const db = require('../database');
const { v4: uuidv4 } = require('uuid');

class MonitoringModel {
  static async logEvent(eventData) {
    const query = `
      INSERT INTO monitoring_events (
        id, exam_id, student_id, event_type, event_data, 
        severity, timestamp
      )
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING *
    `;

    const values = [
      uuidv4(),
      eventData.examId,
      eventData.studentId,
      eventData.eventType,
      JSON.stringify(eventData.eventData),
      eventData.severity || 'low'
    ];

    const result = await db.query(query, values);
    return result.rows[0];
  }

  static async getEventsByExam(examId) {
    const query = `
      SELECT 
        me.*,
        u.full_name as student_name,
        u.email as student_email
      FROM monitoring_events me
      JOIN users u ON me.student_id = u.id
      WHERE me.exam_id = $1
      ORDER BY me.timestamp DESC
    `;

    const result = await db.query(query, [examId]);
    return result.rows;
  }

  static async getEventsByStudent(examId, studentId) {
    const query = `
      SELECT *
      FROM monitoring_events
      WHERE exam_id = $1 AND student_id = $2
      ORDER BY timestamp DESC
    `;

    const result = await db.query(query, [examId, studentId]);
    return result.rows;
  }

  static async getViolationsSummary(examId) {
    const query = `
      SELECT 
        student_id,
        u.full_name as student_name,
        u.email as student_email,
        COUNT(*) as total_events,
        SUM(CASE WHEN event_type = 'tab_switch' THEN 1 ELSE 0 END) as tab_switches,
        SUM(CASE WHEN event_type = 'copy_attempt' THEN 1 ELSE 0 END) as copy_attempts,
        SUM(CASE WHEN event_type = 'paste_attempt' THEN 1 ELSE 0 END) as paste_attempts,
        SUM(CASE WHEN event_type = 'window_blur' THEN 1 ELSE 0 END) as window_blurs,
        SUM(CASE WHEN severity = 'high' THEN 1 ELSE 0 END) as high_severity_count,
        SUM(CASE WHEN severity = 'critical' THEN 1 ELSE 0 END) as critical_severity_count
      FROM monitoring_events me
      JOIN users u ON me.student_id = u.id
      WHERE exam_id = $1
      GROUP BY student_id, u.full_name, u.email
      ORDER BY critical_severity_count DESC, high_severity_count DESC, total_events DESC
    `;

    const result = await db.query(query, [examId]);
    return result.rows;
  }

  static async getFlaggedStudents(examId, threshold = 5) {
    const query = `
      SELECT 
        student_id,
        u.full_name as student_name,
        u.email as student_email,
        COUNT(*) as violation_count,
        array_agg(DISTINCT event_type) as violation_types
      FROM monitoring_events
      JOIN users u ON monitoring_events.student_id = u.id
      WHERE exam_id = $1 AND severity IN ('high', 'critical')
      GROUP BY student_id, u.full_name, u.email
      HAVING COUNT(*) >= $2
      ORDER BY violation_count DESC
    `;

    const result = await db.query(query, [examId, threshold]);
    return result.rows;
  }
}

module.exports = MonitoringModel;
