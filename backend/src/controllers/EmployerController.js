const EmployerService = require('../services/EmployerService');
const Employer = require('../models/Employer');

class EmployerController {
  /**
   * GET /api/employers/metrics
   */
  static async getMetrics(req, res) {
    try {
      const metrics = await EmployerService.getEmployerMetrics();
      res.json(metrics);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch employer metrics',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/employers
   */
  static async getAll(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const employers = await Employer.getAll(limit);
      res.json(employers);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch employers',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/employers/:id
   */
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const employer = await Employer.getById(id);
      
      if (!employer) {
        return res.status(404).json({ error: 'Employer not found' });
      }

      res.json(employer);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch employer',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/employers/:id/jobs
   */
  static async getJobs(req, res) {
    try {
      const { id } = req.params;
      const jobs = await Employer.getJobsByEmployer(id);
      res.json(jobs);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch jobs',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/financial/health
   */
  static async getFinancialHealth(req, res) {
    try {
      const health = await EmployerService.getFinancialHealth();
      res.json(health);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch financial health',
        details: error.message 
      });
    }
  }
}

module.exports = EmployerController;
