import { createHttpDashboardService } from './adapters/http/dashboard';
import { createMockDashboardService, MockScenario } from './adapters/mock/dashboard';
import { apiBaseUrl, apiMode } from '../config';

const query = new URLSearchParams(window.location.search).get('mockScenario');
const scenario: MockScenario = query === 'empty' || query === 'error' ? query : 'success';
export const dashboardService = apiMode === 'http'
  ? createHttpDashboardService(apiBaseUrl)
  : createMockDashboardService(scenario);
