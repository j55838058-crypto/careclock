import client from './axiosClient';

export const fetchDashboardSummary = () =>
  client.get('/dashboard/summary').then((r) => r.data);
