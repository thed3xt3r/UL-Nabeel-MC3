const pool = require('../db');
const ParticipantStatusLog = require('../models/ParticipantStatusLog');
const FinancialJournal = require('../models/FinancialJournal');

class ParticipantService {
  /**
   * Get employment patterns across all participants
   */
  static async getEmploymentPatterns() {
    try {
      const query = `
        SELECT 
          COUNT(DISTINCT psl.participantid) as total_employed,
          COUNT(DISTINCT CASE WHEN psl.currentmode = 'Working' THEN psl.participantid END) as currently_working,
          COUNT(DISTINCT CASE WHEN psl.currentmode = 'Idle' THEN psl.participantid END) as idle,
          COUNT(DISTINCT CASE WHEN psl.currentmode = 'Home' THEN psl.participantid END) as at_home,
          AVG(psl.availablebalance) as avg_balance,
          MIN(psl.availablebalance) as min_balance,
          MAX(psl.availablebalance) as max_balance
        FROM participant_status_logs psl
        WHERE psl.timestamp = (
          SELECT MAX(timestamp) FROM participant_status_logs
        )
      `;

      console.log('Fetching employment patterns...');
      const result = await pool.query(query);
      console.log(`✓ Retrieved employment pattern data`);
      return result.rows[0] || {};
    } catch (error) {
      console.error('✗ Error fetching employment patterns:', error.message);
      throw error;
    }
  }

  /**
   * Get wage analysis
   */
  static async getWageAnalysis() {
    try {
      const query = `
        SELECT 
          j.jobid,
          e.employerid,
          j.hourlyrate,
          COUNT(DISTINCT psl.participantid) as workers,
          AVG(psl.dailyfoodbudget) as avg_daily_food_budget,
          AVG(psl.weeklyextrabudget) as avg_weekly_budget,
          COUNT(DISTINCT CASE WHEN psl.financialstatus = 'Healthy' THEN psl.participantid END) as healthy_workers,
          COUNT(DISTINCT CASE WHEN psl.financialstatus = 'At Risk' THEN psl.participantid END) as at_risk_workers,
          COUNT(DISTINCT CASE WHEN psl.financialstatus = 'In Crisis' THEN psl.participantid END) as crisis_workers
        FROM jobs j
        JOIN employers e ON j.employerid = e.employerid
        LEFT JOIN participant_status_logs psl ON j.jobid = psl.jobid
        GROUP BY j.jobid, e.employerid, j.hourlyrate
        ORDER BY j.hourlyrate DESC
      `;

      console.log('Fetching wage analysis...');
      const result = await pool.query(query);
      console.log(`✓ Retrieved wage analysis for ${result.rows.length} jobs`);
      return result.rows;
    } catch (error) {
      console.error('✗ Error fetching wage analysis:', error.message);
      throw error;
    }
  }

  /**
   * Get cost of living analysis
   */
  static async getCostOfLiving() {
    try {
      const query = `
        SELECT 
          'Housing' as category,
          AVG(a.rentalcost) as avg_cost,
          MIN(a.rentalcost) as min_cost,
          MAX(a.rentalcost) as max_cost,
          COUNT(*) as count
        FROM apartments a
        UNION ALL
        SELECT 
          'Food' as category,
          AVG(r.foodcost) as avg_cost,
          MIN(r.foodcost) as min_cost,
          MAX(r.foodcost) as max_cost,
          COUNT(*) as count
        FROM restaurants r
        UNION ALL
        SELECT 
          'Recreation' as category,
          AVG(p.hourlycost) as avg_cost,
          MIN(p.hourlycost) as min_cost,
          MAX(p.hourlycost) as max_cost,
          COUNT(*) as count
        FROM pubs p
        UNION ALL
        SELECT 
          'Education' as category,
          AVG(s.monthlyfees) as avg_cost,
          MIN(s.monthlyfees) as min_cost,
          MAX(s.monthlyfees) as max_cost,
          COUNT(*) as count
        FROM schools s
        ORDER BY avg_cost DESC
      `;

      console.log('Fetching cost of living...');
      const result = await pool.query(query);
      console.log(`✓ Retrieved cost of living data`);
      return result.rows;
    } catch (error) {
      console.error('✗ Error fetching cost of living:', error.message);
      throw error;
    }
  }

  /**
   * Get participant with full context
   */
  static async getParticipantContext(participantId) {
    try {
      const query = `
        SELECT 
          p.participantid,
          p.age,
          p.householdsize,
          p.havekids,
          p.educationlevel,
          p.joviality,
          psl.timestamp,
          psl.currentmode,
          psl.hungerstatus,
          psl.sleepstatus,
          psl.availablebalance,
          psl.financialstatus,
          psl.dailyfoodbudget,
          psl.weeklyextrabudget,
          j.jobid,
          j.hourlyrate,
          e.employerid
        FROM participants p
        LEFT JOIN participant_status_logs psl ON p.participantid = psl.participantid
        LEFT JOIN jobs j ON psl.jobid = j.jobid
        LEFT JOIN employers e ON j.employerid = e.employerid
        WHERE p.participantid = $1
        ORDER BY psl.timestamp DESC
        LIMIT 1
      `;

      const result = await pool.query(query, [participantId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('✗ Error fetching participant context:', error.message);
      throw error;
    }
  }
}

module.exports = ParticipantService;
