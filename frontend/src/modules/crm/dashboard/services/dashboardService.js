import axiosClient from '../../../../api/axiosClient';

export const dashboardService = {
  async getSummary({ from, to, employeeId, signal } = {}) {
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    if (employeeId) params.employeeId = employeeId;

    const res = await axiosClient.get('/crm/dashboard/summary', { params, signal });
    return res.data?.data || null;
  },

  async getActivities({ from, to, employeeId, page = 1, pageSize = 15, signal } = {}) {
    const params = { page, pageSize };
    if (from) params.from = from;
    if (to) params.to = to;
    if (employeeId) params.employeeId = employeeId;

    const res = await axiosClient.get('/crm/dashboard/activities', { params, signal });
    return res.data?.data || { items: [], total: 0, page, pageSize };
  },

  async getRecentRecords({ from, to, employeeId, page = 1, pageSize = 15, signal } = {}) {
    const params = { page, pageSize };
    if (from) params.from = from;
    if (to) params.to = to;
    if (employeeId) params.employeeId = employeeId;

    const res = await axiosClient.get('/crm/dashboard/recent-records', { params, signal });
    return res.data?.data || { items: [], total: 0, page, pageSize };
  }
};

export default dashboardService;
