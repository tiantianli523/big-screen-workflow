import { createHttpSelfServiceService } from './adapters/http/self-service';
import { createMockSelfServiceService } from './adapters/mock/self-service';
import { apiBaseUrl, apiMode } from '../config';
import { getScenarioFromQuery } from '../utils/self-service';

const query = new URLSearchParams(window.location.search).get('mockScenario');
const scenario = getScenarioFromQuery(query);

export const selfServiceService = apiMode === 'http'
  ? createHttpSelfServiceService(apiBaseUrl)
  : createMockSelfServiceService(scenario);
