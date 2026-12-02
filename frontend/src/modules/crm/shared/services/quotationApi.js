import axiosClient from '../../../../api/axiosClient';

export const quotationApi = {
  async resolveContext(payload) {
    const res = await axiosClient.post('/quotations/context', payload);
    return res.data?.data;
  },

  async getRevisionContext(id) {
    const res = await axiosClient.get(`/quotations/${id}/revision-context`);
    return res.data?.data;
  },

  async approveRevision(quotationId, revisionId, remarks = '') {
    const res = await axiosClient.post(`/quotations/${quotationId}/revisions/${revisionId}/approve`, { remarks });
    return res.data?.data;
  },

  async rejectRevision(quotationId, revisionId, remarks = '') {
    const res = await axiosClient.post(`/quotations/${quotationId}/revisions/${revisionId}/reject`, { remarks });
    return res.data?.data;
  },

  async create(payload) {
    const res = await axiosClient.post('/quotations', payload);
    return res.data?.data;
  },

  async update(id, payload) {
    const res = await axiosClient.put(`/quotations/${id}`, payload);
    return res.data?.data;
  },

  async getRevisions(id) {
    const res = await axiosClient.get(`/quotations/${id}/revisions`);
    return res.data?.items || [];
  },

  async createRevision(id, payload) {
    const res = await axiosClient.post(`/quotations/${id}/revisions`, payload);
    return res.data?.data;
  },

  async updateStatus(id, status) {
    const res = await axiosClient.patch(`/quotations/${id}/status`, { status });
    return res.data?.data;
  }
};

export default quotationApi;
