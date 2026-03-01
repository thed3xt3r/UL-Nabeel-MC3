const pool = require('../db');

class Participant {
  static async getAll(limit = 100) {
    try {
      const query = `
        SELECT * FROM participants
        LIMIT $1
      `;
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching participants:', error);
      throw error;
    }
  }

  static async getById(participantId) {
    try {
      const query = `
        SELECT * FROM participants
        WHERE participantid = $1
      `;
      const result = await pool.query(query, [participantId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching participant:', error);
      throw error;
    }
  }

  static async getWithStatusHistory(participantId, limit = 50) {
    try {
      const query = `
        SELECT 
          p.*,
          json_agg(json_build_object(
            'timestamp', psl.timestamp,
            'currentmode', psl.currentmode,
            'hungerstatus', psl.hungerstatus,
            'sleepstatus', psl.sleepstatus,
            'availablebalance', psl.availablebalance,
            'financialstatus', psl.financialstatus
          ) ORDER BY psl.timestamp DESC) as status_history
        FROM participants p
        LEFT JOIN participant_status_logs psl ON p.participantid = psl.participantid
        WHERE p.participantid = $1
        GROUP BY p.participantid
      `;
      const result = await pool.query(query, [participantId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching participant with status history:', error);
      throw error;
    }
  }

  static async getByEducationLevel(educationLevel) {
    try {
      const query = `
        SELECT * FROM participants
        WHERE educationlevel = $1
      `;
      const result = await pool.query(query, [educationLevel]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching participants by education level:', error);
      throw error;
    }
  }
}

module.exports = Participant;
