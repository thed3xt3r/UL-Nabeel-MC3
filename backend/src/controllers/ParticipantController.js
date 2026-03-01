const ParticipantService = require('../services/ParticipantService');
const Participant = require('../models/Participant');

class ParticipantController {
  /**
   * GET /api/employment/patterns
   */
  static async getEmploymentPatterns(req, res) {
    try {
      const patterns = await ParticipantService.getEmploymentPatterns();
      res.json(patterns);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch employment patterns',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/wages/analysis
   */
  static async getWageAnalysis(req, res) {
    try {
      const analysis = await ParticipantService.getWageAnalysis();
      res.json(analysis);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch wage analysis',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/cost-of-living
   */
  static async getCostOfLiving(req, res) {
    try {
      const costs = await ParticipantService.getCostOfLiving();
      res.json(costs);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch cost of living',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/participants
   */
  static async getAll(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 100;
      const participants = await Participant.getAll(limit);
      res.json(participants);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch participants',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/participants/:id
   */
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const participant = await Participant.getWithStatusHistory(id);
      
      if (!participant) {
        return res.status(404).json({ error: 'Participant not found' });
      }

      res.json(participant);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch participant',
        details: error.message 
      });
    }
  }

  /**
   * GET /api/participants/:id/context
   */
  static async getContext(req, res) {
    try {
      const { id } = req.params;
      const context = await ParticipantService.getParticipantContext(id);
      
      if (!context) {
        return res.status(404).json({ error: 'Participant context not found' });
      }

      res.json(context);
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({ 
        error: 'Failed to fetch participant context',
        details: error.message 
      });
    }
  }
}

module.exports = ParticipantController;
