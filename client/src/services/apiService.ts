import type {
  EmployerMetric,
  FinancialHealth,
  EmploymentPattern,
  WageAnalysis,
  CostOfLiving,
  Employer,
  Participant
} from '../types';

const API_BASE = '/api';

// ============================================
// ERROR HANDLING
// ============================================

class APIError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new APIError(
      response.status,
      `API Error: ${response.status} ${response.statusText}`
    );
  }
  return response.json();
}

// ============================================
// API CALLS
// ============================================

export const apiService = {
  // Health Check
  async ping(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${API_BASE}/ping`);
    return handleResponse(response);
  },

  // Employer Endpoints
  async getEmployerMetrics(): Promise<EmployerMetric[]> {
    const response = await fetch(`${API_BASE}/employers/metrics`);
    return handleResponse(response);
  },

  async getAllEmployers(): Promise<Employer[]> {
    const response = await fetch(`${API_BASE}/employers`);
    return handleResponse(response);
  },

  async getEmployerById(id: number): Promise<Employer> {
    const response = await fetch(`${API_BASE}/employers/${id}`);
    return handleResponse(response);
  },

  async getEmployerJobs(id: number): Promise<any[]> {
    const response = await fetch(`${API_BASE}/employers/${id}/jobs`);
    return handleResponse(response);
  },

  // Financial Endpoints
  async getFinancialHealth(): Promise<FinancialHealth[]> {
    const response = await fetch(`${API_BASE}/financial/health`);
    return handleResponse(response);
  },

  // Participant Endpoints
  async getAllParticipants(): Promise<Participant[]> {
    const response = await fetch(`${API_BASE}/participants`);
    return handleResponse(response);
  },

  async getParticipantById(id: number): Promise<Participant> {
    const response = await fetch(`${API_BASE}/participants/${id}`);
    return handleResponse(response);
  },

  async getParticipantContext(id: number): Promise<any> {
    const response = await fetch(`${API_BASE}/participants/${id}/context`);
    return handleResponse(response);
  },

  // Analysis Endpoints
  async getEmploymentPatterns(): Promise<EmploymentPattern[]> {
    const response = await fetch(`${API_BASE}/employment/patterns`);
    return handleResponse(response);
  },

  async getWageAnalysis(): Promise<WageAnalysis[]> {
    const response = await fetch(`${API_BASE}/wages/analysis`);
    return handleResponse(response);
  },

  async getCostOfLiving(): Promise<CostOfLiving[]> {
    const response = await fetch(`${API_BASE}/cost-of-living`);
    return handleResponse(response);
  }
};

export default apiService;
