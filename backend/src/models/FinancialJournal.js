const pool = require('../db');

class FinancialJournal {
  static async getByParticipantId(participantId, limit = 100) {
    try {
      const query = `
        SELECT * FROM financial_journal
        WHERE participantid = $1
        ORDER BY timestamp DESC
        LIMIT $2
      `;
      const result = await pool.query(query, [participantId, limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching financial journal:', error);
      throw error;
    }
  }

  static async getByCategory(category, limit = 100) {
    try {
      const query = `
        SELECT * FROM financial_journal
        WHERE category = $1
        ORDER BY timestamp DESC
        LIMIT $2
      `;
      const result = await pool.query(query, [category, limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching financial journal by category:', error);
      throw error;
    }
  }

  static async getByDateRange(startDate, endDate) {
    try {
      const query = `
        SELECT * FROM financial_journal
        WHERE timestamp >= $1 AND timestamp <= $2
        ORDER BY timestamp DESC
      `;
      const result = await pool.query(query, [startDate, endDate]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching financial journal by date range:', error);
      throw error;
    }
  }

  static async getTotalByCategory(category) {
    try {
      const query = `
        SELECT 
          category,
          SUM(amount) as total_amount,
          COUNT(*) as transaction_count,
          AVG(amount) as avg_amount
        FROM financial_journal
        WHERE category = $1
        GROUP BY category
      `;
      const result = await pool.query(query, [category]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching category summary:', error);
      throw error;
    }
  }
}

module.exports = FinancialJournal;
