import axiosClient from '../../../api/axiosClient';

const graphDashboardApi = {
  getAvailable: (params = {}) =>
    axiosClient.get('/admin/graph-dashboard/available', { params }).then((r) => r.data?.items || []),
  getAdminLayout: (audienceUserId = 'ALL') =>
    axiosClient
      .get('/admin/graph-dashboard/layout', { params: { audienceUserId } })
      .then((r) => r.data?.items || []),
  saveAdminLayout: (audienceUserId, items) =>
    axiosClient
      .put('/admin/graph-dashboard/layout', { audienceUserId, items })
      .then((r) => r.data?.items || []),
  getEmployeeLayout: () =>
    axiosClient.get('/app/graph-dashboard/layout').then((r) => r.data?.items || [])
};

export default graphDashboardApi;
