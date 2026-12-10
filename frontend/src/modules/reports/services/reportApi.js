import axiosClient from '../../../api/axiosClient';

const reportApi = {
  // Admin
  listAdmin: () => axiosClient.get('/admin/reports').then((r) => r.data?.items || []),
  getAdmin: (id) => axiosClient.get(`/admin/reports/${id}`).then((r) => r.data?.item),
  create: (payload) => axiosClient.post('/admin/reports', payload).then((r) => r.data?.item),
  update: (id, payload) => axiosClient.put(`/admin/reports/${id}`, payload).then((r) => r.data?.item),
  remove: (id) => axiosClient.delete(`/admin/reports/${id}`).then((r) => r.data),
  preview: (payload) => axiosClient.post('/admin/reports/preview', payload).then((r) => r.data?.data),
  chartPreview: (payload) => axiosClient.post('/admin/reports/chart-preview', payload).then((r) => r.data?.data),
  getChart: (id, isAdmin) =>
    axiosClient.get(`${isAdmin ? '/admin/reports' : '/reports'}/${id}/chart`).then((r) => r.data?.data),
  getOwners: () => axiosClient.get('/admin/reports/owners').then((r) => r.data?.items || []),
  getGroups: () => axiosClient.get('/admin/reports/groups').then((r) => r.data?.items || []),
  getColumns: (module) => axiosClient.get(`/admin/reports/columns/${module}`).then((r) => r.data?.items || []),

  // Employee + Shared
  listShared: () => axiosClient.get('/reports/shared').then((r) => r.data?.items || []),
  getShared: (id) => axiosClient.get(`/reports/${id}`).then((r) => r.data?.item),
  runReport: (id, isAdmin, page = 1, pageSize = 25) =>
    axiosClient
      .post(`${isAdmin ? '/admin/reports' : '/reports'}/${id}/run`, null, {
        params: { page, pageSize }
      })
      .then((r) => r.data),
  exportReport: async (id, isAdmin, format = 'pdf', fileName = 'CustomReport') => {
    const res = await axiosClient.post(
      `${isAdmin ? '/admin/reports' : '/reports'}/${id}/export`,
      null,
      { params: { format }, responseType: 'blob' }
    );
    const ext = format === 'excel' ? 'xlsx' : 'pdf';
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }
};

export default reportApi;
