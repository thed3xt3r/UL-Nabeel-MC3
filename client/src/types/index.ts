// ============================================
// API RESPONSE TYPES
// ============================================

export interface EmployerMetric {
  employerid: number;
  avg_monthly_revenue: number;
  total_revenue: number;
  avg_customers: number;
  early_revenue: number;
  recent_revenue: number;
  growth_rate: number;
  status: 'Thriving' | 'Growing' | 'Stable' | 'Declining';
}

export interface FinancialHealth {
  educationlevel: string;
  participant_count: number;
  avg_monthly_income: number;
  avg_monthly_expenses: number;
  avg_balance: number;
  avg_surplus: number;
  affordability_ratio: number;
  financial_status: 'Comfortable' | 'Tight' | 'Strained';
}

export interface EmploymentPattern {
  employerid: number;
  base_employees: number;
  job_changes: number;
  turnover_rate: number;
  avg_wage: number;
  stability: 'Very Stable' | 'Stable' | 'Moderate' | 'High Turnover';
}

export interface WageAnalysis {
  education_level: string;
  job_count: number;
  avg_hourly_wage: number;
  min_wage: number;
  max_wage: number;
  avg_annual_wage: number;
}

export interface CostOfLiving {
  month: string;
  avg_housing: number;
  avg_food: number;
  avg_recreation: number;
  avg_education: number;
  total_expenses: number;
}

export interface Employer {
  employerid: number;
  location: string;
  buildingid: number;
  job_count: number;
  avg_hourly_rate: number;
}

export interface Participant {
  participantid: number;
  name: string;
  educationlevel: string;
  age: number;
}

// ============================================
// UI STATE TYPES
// ============================================

export interface DashboardData {
  employerMetrics: EmployerMetric[];
  financialHealth: FinancialHealth[];
  employmentPatterns: EmploymentPattern[];
  wageAnalysis: WageAnalysis[];
  costOfLiving: CostOfLiving[];
}

export type TabType = 'businesses' | 'residents' | 'employment' | 'financial';

export interface FilterState {
  timeFilter: 'all' | 'month' | 'quarter' | 'year';
  selectedCategory: string;
  selectedEmployer: number | null;
}

// ============================================
// CHART DATA TYPES
// ============================================

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface TimeSeriesData {
  timestamp: string;
  [key: string]: string | number;
}
