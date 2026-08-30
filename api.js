import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const api = {
  // Health & Dashboard
  getHealth: () => client.get('/health'),
  getDashboardStats: () => client.get('/dashboard/stats'),

  // Users & IAM
  getUsers: () => client.get('/users'),
  createUser: (userData) => client.post('/users', userData),
  updateUser: (id, userData) => client.put(`/users/${id}`, userData),
  deleteUser: (id) => client.delete(`/users/${id}`),
  toggleMfa: (id) => client.post(`/users/${id}/toggle-mfa`),
  getRoles: () => client.get('/roles'),
  getPermissions: () => client.get('/permissions'),

  // VPCs
  getVpcs: () => client.get('/vpcs'),
  createVpc: (vpcData) => client.post('/vpcs', vpcData),
  getVpcDetails: (id) => client.get(`/vpcs/${id}`),
  toggleVpcIsolation: (id) => client.put(`/vpcs/${id}/toggle-isolation`),

  // Applications
  getApplications: () => client.get('/applications'),
  createApplication: (appData) => client.post('/applications', appData),
  updateApplication: (id, appData) => client.put(`/applications/${id}`, appData),
  quarantineApplication: (id) => client.post(`/applications/${id}/quarantine`),

  // Security Groups & Rules
  getSecurityGroups: () => client.get('/security-groups'),
  createSecurityGroup: (sgData) => client.post('/security-groups', sgData),
  updateSecurityGroup: (id, sgData) => client.put(`/security-groups/${id}`, sgData),
  addSecurityRule: (sgId, ruleData) => client.post(`/security-groups/${sgId}/rules`, ruleData),
  deleteSecurityRule: (ruleId) => client.delete(`/security-groups/rules/${ruleId}`),

  // Kubernetes
  getK8sNamespaces: () => client.get('/k8s/namespaces'),
  getK8sPolicies: () => client.get('/k8s/policies'),
  testK8sTraffic: (payload) => client.post('/k8s/test-traffic', payload),

  // Attack Simulation
  simulateAttack: (scenarioId, customTarget) => 
    client.post('/simulate-attack', { scenario_id: scenarioId, custom_target: customTarget }),
  getSimulationHistory: () => client.get('/simulations/history'),

  // Security Logs
  getLogs: (params) => client.get('/logs', { params }),
  createLog: (logData) => client.post('/logs', logData),
  clearLogs: () => client.delete('/logs/clear'),

  // Recommendations
  getRecommendations: () => client.get('/recommendations'),
  remediateRecommendation: (id) => client.post(`/recommendations/remediate/${id}`),
  resetRecommendations: () => client.post('/recommendations/reset'),
};

export default api;
