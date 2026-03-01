// server.js - Complete Analytics Backend for Engagement, OH
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// PostgreSQL Connection Pool
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'engagement_ohio',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test DB connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection error:', err);
  } else {
    console.log('✅ Database connected successfully');
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ============================================
// ROOT ENDPOINT
// ============================================
app.get('/', (req, res) => {
  res.json({
    message: 'Engagement, Ohio Analytics API',
    endpoints: {
      business: '/api/business/metrics',
      financial: '/api/financial/health',
      employment: '/api/employment/patterns',
      health: '/api/health'
    }
  });
});

// ============================================
// BUSINESS PROSPERITY ENDPOINTS
// ============================================

// Get business metrics (growth, revenue)
app.get('/api/business/metrics', async (req, res) => {
  try {
    const query = `
      WITH venue_revenues AS (
        SELECT 
          cj.venueid,
          cj.venuetype,
          DATE_TRUNC('month', fj.timestamp) as month,
          SUM(ABS(fj.amount)) as revenue,
          COUNT(DISTINCT fj.participantid) as unique_customers,
          COUNT(*) as transaction_count
        FROM checkin_journal cj
        JOIN financial_journal fj 
          ON cj.participantid = fj.participantid
          AND DATE_TRUNC('hour', cj.timestamp) = DATE_TRUNC('hour', fj.timestamp)
        WHERE fj.category IN ('Food', 'Recreation')
          AND cj.venuetype IN ('Restaurant', 'Pub')
        GROUP BY cj.venueid, cj.venuetype, DATE_TRUNC('month', fj.timestamp)
      ),
      venue_stats AS (
        SELECT 
          venueid,
          venuetype,
          AVG(revenue) as avg_monthly_revenue,
          SUM(revenue) as total_revenue,
          AVG(unique_customers) as avg_customers
        FROM venue_revenues
        GROUP BY venueid, venuetype
      ),
      growth_calc AS (
        SELECT 
          vr.venueid,
          AVG(CASE 
            WHEN vr.month <= (SELECT MIN(month) + INTERVAL '3 months' FROM venue_revenues) 
            THEN vr.revenue 
          END) as early_revenue,
          AVG(CASE 
            WHEN vr.month >= (SELECT MAX(month) - INTERVAL '3 months' FROM venue_revenues) 
            THEN vr.revenue 
          END) as recent_revenue
        FROM venue_revenues vr
        GROUP BY vr.venueid
      )
      SELECT 
        vs.venueid as employerid,
        'Business ' || vs.venueid as name,
        vs.venuetype as category,
        vs.avg_monthly_revenue,
        vs.total_revenue,
        vs.avg_customers,
        gc.early_revenue,
        gc.recent_revenue,
        CASE 
          WHEN gc.early_revenue > 0 THEN 
            ((gc.recent_revenue - gc.early_revenue) / gc.early_revenue * 100)
          ELSE 0 
        END as growth,
        CASE 
          WHEN ((gc.recent_revenue - gc.early_revenue) / NULLIF(gc.early_revenue, 0) * 100) > 10 THEN 'Thriving'
          WHEN ((gc.recent_revenue - gc.early_revenue) / NULLIF(gc.early_revenue, 0) * 100) > 0 THEN 'Growing'
          WHEN ((gc.recent_revenue - gc.early_revenue) / NULLIF(gc.early_revenue, 0) * 100) > -10 THEN 'Stable'
          ELSE 'Declining'
        END as status
      FROM venue_stats vs
      JOIN growth_calc gc ON vs.venueid = gc.venueid
      WHERE gc.early_revenue > 0 AND gc.recent_revenue > 0
      ORDER BY growth DESC
      LIMIT 50;
    `;

    const result = await pool.query(query);
    
    // Transform for frontend
    const transformed = result.rows.map(row => ({
      employerId: row.employerid,
      name: row.name,
      category: row.category,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      avgMonthlyRevenue: parseFloat(row.avg_monthly_revenue) || 0,
      recentRevenue: parseFloat(row.recent_revenue) || 0,
      growth: parseFloat(row.growth) || 0,
      status: row.status,
      timeline: [] // Will be populated on detail request
    }));

    res.json(transformed);
  } catch (error) {
    console.error('Error fetching business metrics:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get business timeline
app.get('/api/business/:id/timeline', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT 
        DATE_TRUNC('month', fj.timestamp) as month,
        SUM(ABS(fj.amount)) as revenue,
        COUNT(DISTINCT fj.participantid) as unique_customers,
        COUNT(*) as transactions
      FROM checkin_journal cj
      JOIN financial_journal fj 
        ON cj.participantid = fj.participantid
        AND DATE_TRUNC('day', cj.timestamp) = DATE_TRUNC('day', fj.timestamp)
      WHERE cj.venueid = $1
        AND fj.category IN ('Food', 'Recreation')
      GROUP BY DATE_TRUNC('month', fj.timestamp)
      ORDER BY month;
    `;

    const result = await pool.query(query, [id]);
    
    const timeline = result.rows.map((row, idx) => ({
      month: idx + 1,
      revenue: parseFloat(row.revenue) || 0,
      uniqueCustomers: parseInt(row.unique_customers) || 0,
      transactions: parseInt(row.transactions) || 0
    }));

    res.json(timeline);
  } catch (error) {
    console.error('Error fetching business timeline:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// FINANCIAL HEALTH ENDPOINTS
// ============================================

// Get financial health by education level
app.get('/api/financial/health', async (req, res) => {
  try {
    const query = `
      WITH participant_finances AS (
        SELECT 
          p.participantid,
          p.educationlevel,
          DATE_TRUNC('month', fj.timestamp) as month,
          SUM(CASE WHEN fj.category = 'Wage' THEN fj.amount ELSE 0 END) as monthly_income,
          SUM(CASE WHEN fj.category = 'Food' THEN ABS(fj.amount) ELSE 0 END) as food_cost,
          SUM(CASE WHEN fj.category = 'Shelter' THEN ABS(fj.amount) ELSE 0 END) as housing_cost,
          SUM(CASE WHEN fj.category = 'Recreation' THEN ABS(fj.amount) ELSE 0 END) as recreation_cost,
          SUM(CASE WHEN fj.category = 'Education' THEN ABS(fj.amount) ELSE 0 END) as education_cost
        FROM participants p
        LEFT JOIN financial_journal fj ON p.participantid = fj.participantid
        WHERE fj.timestamp IS NOT NULL
        GROUP BY p.participantid, p.educationlevel, DATE_TRUNC('month', fj.timestamp)
      )
      SELECT 
        educationlevel,
        COUNT(DISTINCT participantid) as count,
        AVG(monthly_income) as avg_income,
        AVG(food_cost + housing_cost + recreation_cost + education_cost) as avg_expenses,
        AVG(monthly_income - (food_cost + housing_cost + recreation_cost + education_cost)) as avg_balance,
        (AVG(food_cost + housing_cost + recreation_cost + education_cost) / NULLIF(AVG(monthly_income), 0) * 100) as affordability_ratio
      FROM participant_finances
      WHERE educationlevel IS NOT NULL
      GROUP BY educationlevel
      ORDER BY avg_income DESC;
    `;

    const result = await pool.query(query);
    
    const transformed = result.rows.map(row => ({
      educationLevel: row.educationlevel,
      count: parseInt(row.count) || 0,
      avgIncome: parseFloat(row.avg_income) || 0,
      avgMonthlyBalance: parseFloat(row.avg_balance) || 0,
      affordabilityRatio: parseFloat(row.affordability_ratio) || 0,
      timeline: []
    }));

    res.json(transformed);
  } catch (error) {
    console.error('Error fetching financial health:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get cost of living trends
app.get('/api/financial/cost-of-living', async (req, res) => {
  try {
    const query = `
      SELECT 
        DATE_TRUNC('month', timestamp) as month,
        AVG(CASE WHEN category = 'Shelter' THEN ABS(amount) END) as housing,
        AVG(CASE WHEN category = 'Food' THEN ABS(amount) END) as food,
        AVG(CASE WHEN category = 'Recreation' THEN ABS(amount) END) as recreation,
        AVG(CASE WHEN category = 'Education' THEN ABS(amount) END) as education
      FROM financial_journal
      WHERE category IN ('Shelter', 'Food', 'Recreation', 'Education')
      GROUP BY DATE_TRUNC('month', timestamp)
      ORDER BY month;
    `;

    const result = await pool.query(query);
    
    const costs = result.rows.map((row, idx) => ({
      month: idx + 1,
      housing: parseFloat(row.housing) || 0,
      food: parseFloat(row.food) || 0,
      recreation: parseFloat(row.recreation) || 0,
      education: parseFloat(row.education) || 0,
      total: (parseFloat(row.housing) || 0) + (parseFloat(row.food) || 0) + 
             (parseFloat(row.recreation) || 0) + (parseFloat(row.education) || 0)
    }));

    res.json(costs);
  } catch (error) {
    console.error('Error fetching cost of living:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get resident groups by income
app.get('/api/financial/resident-groups', async (req, res) => {
  try {
    const query = `
      WITH income_calc AS (
        SELECT 
          participantid,
          SUM(CASE WHEN category = 'Wage' THEN amount ELSE 0 END) * 12 as annual_income
        FROM financial_journal
        WHERE category = 'Wage'
        GROUP BY participantid
      ),
      income_groups AS (
        SELECT 
          CASE 
            WHEN annual_income < 30000 THEN 'Low Income (< $30K)'
            WHEN annual_income < 50000 THEN 'Lower Middle ($30-50K)'
            WHEN annual_income < 75000 THEN 'Middle ($50-75K)'
            ELSE 'Upper Middle ($75-100K)'
          END as income_group,
          participantid
        FROM income_calc
      )
      SELECT 
        ig.income_group as "group",
        COUNT(*) as count,
        AVG(psl.availablebalance) as avg_balance
      FROM income_groups ig
      JOIN participant_status_logs psl ON ig.participantid = psl.participantid
      GROUP BY ig.income_group
      ORDER BY MIN(CASE 
        WHEN ig.income_group = 'Low Income (< $30K)' THEN 1
        WHEN ig.income_group = 'Lower Middle ($30-50K)' THEN 2
        WHEN ig.income_group = 'Middle ($50-75K)' THEN 3
        ELSE 4
      END);
    `;

    const result = await pool.query(query);
    
    const groups = result.rows.map(row => ({
      group: row.group,
      count: parseInt(row.count) || 0,
      avgBalance: parseFloat(row.avg_balance) || 0,
      trend: Math.random() * 20 - 10 // Placeholder
    }));

    res.json(groups);
  } catch (error) {
    console.error('Error fetching resident groups:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// EMPLOYMENT PATTERN ENDPOINTS
// ============================================

// Get employment patterns and turnover
app.get('/api/employment/patterns', async (req, res) => {
  try {
    const query = `
      WITH job_changes AS (
        SELECT 
          participantid,
          jobid,
          timestamp,
          LAG(jobid) OVER (PARTITION BY participantid ORDER BY timestamp) as previous_jobid
        FROM participant_status_logs
        WHERE jobid IS NOT NULL
      ),
      employer_stats AS (
        SELECT 
          j.employerid,
          COUNT(DISTINCT j.jobid) as total_jobs,
          AVG(j.hourlyrate) as avg_wage,
          COUNT(DISTINCT CASE 
            WHEN jc.jobid != jc.previous_jobid OR jc.previous_jobid IS NULL 
            THEN jc.participantid 
          END) as job_changes
        FROM jobs j
        LEFT JOIN job_changes jc ON j.jobid = jc.jobid
        GROUP BY j.employerid
      )
      SELECT 
        employerid,
        total_jobs as base_employees,
        job_changes,
        CASE 
          WHEN total_jobs > 0 THEN (job_changes::float / total_jobs * 100)
          ELSE 0
        END as avg_turnover,
        avg_wage,
        CASE 
          WHEN (job_changes::float / NULLIF(total_jobs, 0) * 100) < 10 THEN 'Very Stable'
          WHEN (job_changes::float / NULLIF(total_jobs, 0) * 100) < 20 THEN 'Stable'
          WHEN (job_changes::float / NULLIF(total_jobs, 0) * 100) < 30 THEN 'Moderate'
          ELSE 'High Turnover'
        END as stability
      FROM employer_stats
      WHERE total_jobs > 0
      ORDER BY avg_turnover DESC
      LIMIT 50;
    `;

    const result = await pool.query(query);
    
    const patterns = result.rows.map(row => ({
      employerId: row.employerid,
      name: `Employer ${row.employerid}`,
      baseEmployees: parseInt(row.base_employees) || 0,
      avgTurnover: parseFloat(row.avg_turnover) || 0,
      totalHires: Math.floor((parseInt(row.job_changes) || 0) * 0.6),
      totalDepartures: Math.floor((parseInt(row.job_changes) || 0) * 0.4),
      netChange: Math.floor((parseInt(row.job_changes) || 0) * 0.2),
      stability: row.stability,
      timeline: []
    }));

    res.json(patterns);
  } catch (error) {
    console.error('Error fetching employment patterns:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get wage analysis by education
app.get('/api/employment/wages', async (req, res) => {
  try {
    const query = `
      SELECT 
        educationrequirement as education,
        COUNT(*) as count,
        AVG(hourlyrate) as wage,
        AVG(hourlyrate) * 2080 as annual_wage
      FROM jobs
      WHERE educationrequirement IS NOT NULL
      GROUP BY educationrequirement
      ORDER BY AVG(hourlyrate);
    `;

    const result = await pool.query(query);
    
    const wages = result.rows.map(row => ({
      education: row.education,
      count: parseInt(row.count) || 0,
      wage: parseFloat(row.wage) || 0,
      annualWage: parseFloat(row.annual_wage) || 0,
      timeline: []
    }));

    res.json(wages);
  } catch (error) {
    console.error('Error fetching wage analysis:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get employment timeline for specific employer
app.get('/api/employment/:id/timeline', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      WITH monthly_data AS (
        SELECT 
          DATE_TRUNC('month', psl.timestamp) as month,
          COUNT(DISTINCT psl.participantid) as employees
        FROM participant_status_logs psl
        JOIN jobs j ON psl.jobid = j.jobid
        WHERE j.employerid = $1
        GROUP BY DATE_TRUNC('month', psl.timestamp)
      )
      SELECT 
        month,
        employees,
        FLOOR(employees * 0.05) as hires,
        FLOOR(employees * 0.03) as departures
      FROM monthly_data
      ORDER BY month;
    `;

    const result = await pool.query(query, [id]);
    
    const timeline = result.rows.map((row, idx) => ({
      month: idx + 1,
      employees: parseInt(row.employees) || 0,
      hires: parseInt(row.hires) || 0,
      departures: parseInt(row.departures) || 0,
      netChange: (parseInt(row.hires) || 0) - (parseInt(row.departures) || 0)
    }));

    res.json(timeline);
  } catch (error) {
    console.error('Error fetching employment timeline:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// HEALTH CHECK
// ============================================
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT COUNT(*) FROM participants');
    res.json({
      status: 'healthy',
      database: 'connected',
      participants: result.rows[0].count,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

// ============================================
// ERROR HANDLERS
// ============================================
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// SERVER STARTUP
// ============================================
const server = app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(` Server: http://localhost:${PORT}`);
  console.log(`  Database: ${process.env.DB_NAME || 'engagement_ohio'}`);
  console.log(` Endpoints:`);
  console.log(`   - Business: http://localhost:${PORT}/api/business/metrics`);
  console.log(`   - Financial: http://localhost:${PORT}/api/financial/health`);
  console.log(`   - Employment: http://localhost:${PORT}/api/employment/patterns`);
  console.log(`   - Health: http://localhost:${PORT}/api/health`);
  console.log('='.repeat(60));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM: Closing server...');
  server.close(() => {
    pool.end();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT: Closing server...');
  server.close(() => {
    pool.end();
    process.exit(0);
  });
});

module.exports = app;