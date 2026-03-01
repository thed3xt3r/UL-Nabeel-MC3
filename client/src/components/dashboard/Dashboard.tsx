import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Briefcase,
  Building2,
  AlertTriangle
} from 'lucide-react';
import Card from '../shared/Card';
import Tabs from '../shared/Tabs';
import LoadingSkeleton from '../shared/LoadingSkeleton';
import LineChartComponent from '../charts/LineChartComponent';
import BarChartComponent from '../charts/BarChartComponent';
import apiService from '../../services/apiService';
import type {
  DashboardData,
  TabType,
  EmployerMetric,
  FinancialHealth,
  EmploymentPattern,
  WageAnalysis,
  CostOfLiving
} from '../../types';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('businesses');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardData>({
    employerMetrics: [],
    financialHealth: [],
    employmentPatterns: [],
    wageAnalysis: [],
    costOfLiving: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [employers, financial, employment, wages, costs] = await Promise.all(
        [
          apiService.getEmployerMetrics(),
          apiService.getFinancialHealth(),
          apiService.getEmploymentPatterns(),
          apiService.getWageAnalysis(),
          apiService.getCostOfLiving()
        ]
      ).catch((err) => {
        console.error('Error fetching data:', err);
        throw err;
      });

      setData({
        employerMetrics: employers || [],
        financialHealth: financial || [],
        employmentPatterns: employment || [],
        wageAnalysis: wages || [],
        costOfLiving: costs || []
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dashboard data'
      );
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'businesses' as TabType, label: 'Businesses', icon: <Building2 size={18} /> },
    { id: 'residents' as TabType, label: 'Residents', icon: <Users size={18} /> },
    { id: 'employment' as TabType, label: 'Employment', icon: <Briefcase size={18} /> },
    { id: 'financial' as TabType, label: 'Financial', icon: <DollarSign size={18} /> }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Engagement Ohio Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Comprehensive analytics for businesses and residents
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {/* Error Message */}
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
            <p className="font-medium">Error loading data</p>
            <p className="text-sm mt-1">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <LoadingSkeleton count={4} />
        ) : (
          <div className="mt-8">
            {/* Businesses Tab */}
            {activeTab === 'businesses' && (
              <BusinessesView
                metrics={data.employerMetrics}
                patterns={data.employmentPatterns}
              />
            )}

            {/* Residents Tab */}
            {activeTab === 'residents' && (
              <ResidentsView financial={data.financialHealth} />
            )}

            {/* Employment Tab */}
            {activeTab === 'employment' && (
              <EmploymentView
                patterns={data.employmentPatterns}
                wages={data.wageAnalysis}
              />
            )}

            {/* Financial Tab */}
            {activeTab === 'financial' && (
              <FinancialView
                health={data.financialHealth}
                costs={data.costOfLiving}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Sub-components for each tab
const BusinessesView: React.FC<{
  metrics: EmployerMetric[];
  patterns: EmploymentPattern[];
}> = ({ metrics, patterns }) => {
  const thriving = metrics.filter((m) => m.status === 'Thriving').length;
  const declining = metrics.filter((m) => m.status === 'Declining').length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Total Businesses"
          value={metrics.length}
          icon={<Building2 />}
          color="blue"
        />
        <Card
          title="Thriving"
          value={thriving}
          icon={<TrendingUp />}
          color="green"
        />
        <Card
          title="Declining"
          value={declining}
          icon={<TrendingDown />}
          color="red"
        />
        <Card
          title="Avg Revenue"
          value={`$${(metrics.reduce((sum, m) => sum + m.avg_monthly_revenue, 0) / metrics.length / 1000).toFixed(1)}K`}
          icon={<DollarSign />}
          color="purple"
        />
      </div>

      {/* Growth Rate Chart */}
      {metrics.length > 0 && (
        <BarChartComponent
          data={metrics.map((m) => ({
            name: `Business ${m.employerid}`,
            value: parseFloat(m.growth_rate.toFixed(2))
          }))}
          title="Growth Rate by Business"
          dataKey="value"
          xAxisKey="name"
          color="#10b981"
        />
      )}
    </div>
  );
};

const ResidentsView: React.FC<{ financial: FinancialHealth[] }> = ({
  financial
}) => {
  const totalParticipants = financial.reduce(
    (sum, f) => sum + f.participant_count,
    0
  );
  const avgIncome =
    financial.reduce((sum, f) => sum + f.avg_monthly_income, 0) / financial.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Total Residents"
          value={totalParticipants}
          icon={<Users />}
          color="blue"
        />
        <Card
          title="Avg Monthly Income"
          value={`$${avgIncome.toFixed(0)}`}
          icon={<DollarSign />}
          color="green"
        />
        <Card
          title="Education Levels"
          value={financial.length}
          icon={<Briefcase />}
          color="yellow"
        />
        <Card
          title="Status"
          value="Monitored"
          icon={<Users />}
          color="purple"
        />
      </div>

      {financial.length > 0 && (
        <BarChartComponent
          data={financial.map((f) => ({
            name: f.educationlevel || 'Unknown',
            value: f.avg_monthly_income
          }))}
          title="Income by Education Level"
          dataKey="value"
          xAxisKey="name"
          color="#3b82f6"
        />
      )}
    </div>
  );
};

const EmploymentView: React.FC<{
  patterns: EmploymentPattern[];
  wages: WageAnalysis[];
}> = ({ patterns, wages }) => {
  const avgTurnover =
    patterns.reduce((sum, p) => sum + p.turnover_rate, 0) / patterns.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Job Positions"
          value={patterns.reduce((sum, p) => sum + p.base_employees, 0)}
          icon={<Briefcase />}
          color="blue"
        />
        <Card
          title="Avg Turnover Rate"
          value={`${avgTurnover.toFixed(1)}%`}
          icon={<TrendingDown />}
          color="orange"
        />
        <Card
          title="Wage Tiers"
          value={wages.length}
          icon={<DollarSign />}
          color="green"
        />
        <Card
          title="Active Hires"
          value={patterns.reduce((sum, p) => sum + p.job_changes, 0)}
          icon={<Users />}
          color="purple"
        />
      </div>

      {wages.length > 0 && (
        <BarChartComponent
          data={wages.map((w) => ({
            name: w.education_level || 'Unknown',
            value: parseFloat(w.avg_hourly_wage.toFixed(2))
          }))}
          title="Hourly Wage by Education"
          dataKey="value"
          xAxisKey="name"
          color="#f59e0b"
        />
      )}
    </div>
  );
};

const FinancialView: React.FC<{
  health: FinancialHealth[];
  costs: CostOfLiving[];
}> = ({ health, costs }) => {
  const totalExpenses =
    costs.length > 0
      ? costs[costs.length - 1].total_expenses
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Monitored Demographics"
          value={health.length}
          icon={<Users />}
          color="blue"
        />
        <Card
          title="Latest Total Expenses"
          value={`$${totalExpenses.toFixed(0)}`}
          icon={<DollarSign />}
          color="red"
        />
        <Card
          title="Affordable Status"
          value={health.filter((h) => h.financial_status === 'Comfortable').length}
          icon={<TrendingUp />}
          color="green"
        />
        <Card
          title="Strained Status"
          value={health.filter((h) => h.financial_status === 'Strained').length}
          icon={<AlertTriangle />}
          color="red"
        />
      </div>

      {costs.length > 0 && (
        <LineChartComponent
          data={costs.map((c) => ({
            name: new Date(c.month).toLocaleDateString(),
            avg_housing: parseFloat(c.avg_housing.toFixed(2)),
            avg_food: parseFloat(c.avg_food.toFixed(2)),
            avg_recreation: parseFloat(c.avg_recreation.toFixed(2))
          }))}
          title="Cost of Living Trends"
          dataKeys={[
            { key: 'avg_housing', stroke: '#8b5cf6', name: 'Housing' },
            { key: 'avg_food', stroke: '#ec4899', name: 'Food' },
            { key: 'avg_recreation', stroke: '#06b6d4', name: 'Recreation' }
          ]}
        />
      )}
    </div>
  );
};

export default Dashboard;
