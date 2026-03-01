const express = require('express');
const router = express.Router();
const EmployerController = require('./controllers/EmployerController');
const ParticipantController = require('./controllers/ParticipantController');

// ============================================
// HEALTH CHECKS
// ============================================
router.get('/ping', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// ============================================
// EMPLOYER ENDPOINTS
// ============================================
router.get('/employers/metrics', EmployerController.getMetrics);
router.get('/employers', EmployerController.getAll);
router.get('/employers/:id', EmployerController.getById);
router.get('/employers/:id/jobs', EmployerController.getJobs);

// ============================================
// FINANCIAL ENDPOINTS
// ============================================
router.get('/financial/health', EmployerController.getFinancialHealth);

// ============================================
// PARTICIPANT ENDPOINTS
// ============================================
router.get('/participants', ParticipantController.getAll);
router.get('/participants/:id', ParticipantController.getById);
router.get('/participants/:id/context', ParticipantController.getContext);

// ============================================
// ANALYSIS ENDPOINTS
// ============================================
router.get('/employment/patterns', ParticipantController.getEmploymentPatterns);
router.get('/wages/analysis', ParticipantController.getWageAnalysis);
router.get('/cost-of-living', ParticipantController.getCostOfLiving);

module.exports = router;
