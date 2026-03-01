const pool = require('../db');

class Employer {
  static async getAll(limit = 100) {
    try {
      const query = `
        SELECT * FROM employers
        LIMIT $1
      `;
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching employers:', error);
      throw error;
    }
  }

  static async getById(employerId) {
    try {
      const query = `
        SELECT * FROM employers
        WHERE employerid = $1
      `;
      const result = await pool.query(query, [employerId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching employer:', error);
      throw error;
    }
  }

  static async getWithJobs(employerId) {
    try {
      const query = `
        SELECT 
          e.*,
          json_agg(j.*) as jobs
        FROM employers e
        LEFT JOIN jobs j ON e.employerid = j.employerid
        WHERE e.employerid = $1
        GROUP BY e.employerid
      `;
      const result = await pool.query(query, [employerId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching employer with jobs:', error);
      throw error;
    }
  }

  static async getJobsByEmployer(employerId) {
    try {
      const query = `
        SELECT j.* FROM jobs j
        WHERE j.employerid = $1
      `;
      const result = await pool.query(query, [employerId]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching jobs for employer:', error);
      throw error;
    }
  }
}

module.exports = Employer;
