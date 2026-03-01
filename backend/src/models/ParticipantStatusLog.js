const pool = require('../db');

class ParticipantStatusLog {
  /**
   * Get all participant status logs with pagination
   */
  static async getAll(limit = 100, offset = 0) {
    try {
      const query = `
        SELECT * FROM participant_status_logs
        ORDER BY timestamp DESC
        LIMIT $1 OFFSET $2
      `;
      const result = await pool.query(query, [limit, offset]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching participant status logs:', error);
      throw error;
    }
  }

  /**
   * Get status log for a specific participant
   */
  static async getByParticipantId(participantId) {
    try {
      const query = `
        SELECT * FROM participant_status_logs
        WHERE participantid = $1
        ORDER BY timestamp DESC
      `;
      const result = await pool.query(query, [participantId]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching participant status log:', error);
      throw error;
    }
  }

  /**
   * Get latest status for a participant
   */
  static async getLatestByParticipantId(participantId) {
    try {
      const query = `
        SELECT * FROM participant_status_logs
        WHERE participantid = $1
        ORDER BY timestamp DESC
        LIMIT 1
      `;
      const result = await pool.query(query, [participantId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching latest participant status:', error);
      throw error;
    }
  }
}

module.exports = ParticipantStatusLog;
