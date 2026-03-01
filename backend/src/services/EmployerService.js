const pool = require('../db');
const Employer = require('../models/Employer');
const FinancialJournal = require('../models/FinancialJournal');

class EmployerService {
  /**
   * Get employer metrics with revenue trends
   */
  static async getEmployerMetrics() {
    try {
      const query = `
        SELECT 
          e.employerid,
          COUNT(DISTINCT j.jobid) as job_count,
          AVG(j.hourlyrate) as avg_hourly_rate,
          COUNT(DISTINCT psl.participantid) as unique_employees
        FROM employers e
        LEFT JOIN jobs j ON e.employerid = j.employerid
        LEFT JOIN participant_status_logs psl ON j.jobid = psl.jobid
        GROUP BY e.employerid
        ORDER BY avg_hourly_rate DESC
      `;

      console.log('Executing employer metrics query...');
      const result = await pool.query(query);
      console.log(`✓ Retrieved ${result.rows.length} employer records`);
      return result.rows;
    } catch (error) {
      console.error('✗ Error fetching employer metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get financial health overview
   */
  static async getFinancialHealth() {
    try {
      const query = `
        SELECT 
          fj.category,
          COUNT(*) as transaction_count,
          SUM(fj.amount) as total_amount,
          AVG(fj.amount) as avg_amount,
          MIN(fj.amount) as min_amount,
          MAX(fj.amount) as max_amount,
          STDDEV_POP(fj.amount) as std_dev
        FROM financial_journal fj
        WHERE fj.category IS NOT NULL
        GROUP BY fj.category
        ORDER BY total_amount DESC
      `;

      console.log('Fetching financial health...');
      const result = await pool.query(query);
      console.log(`✓ Retrieved financial health for ${result.rows.length} categories`);
      return result.rows;
    } catch (error) {
      console.error('✗ Error fetching financial health:', error.message);
      throw error;
    }
  }
}

module.exports = EmployerService;
