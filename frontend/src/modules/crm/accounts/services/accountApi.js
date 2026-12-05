import axiosClient from '../../../../api/axiosClient';

export const accountApi = {
  async create(payload) {
    const res = await axiosClient.post('/sales-crm/accounts', payload);
    return res.data?.data;
  },

  async list(params = {}, onlyMine = false, signal = undefined) {
    const endpoint = onlyMine ? '/sales-crm/accounts/my' : '/sales-crm/accounts';
    const res = await axiosClient.get(endpoint, { params, signal });
    return res.data;
  },

  async getFilterOptions(params = {}, signal = undefined) {
    const res = await axiosClient.get('/sales-crm/accounts/filter-options', { params, signal });
    return res.data?.data || {};
  },

  async getById(id) {
    const res = await axiosClient.get(`/sales-crm/accounts/${id}`);
    return res.data;
  },

  async update(id, payload) {
    const res = await axiosClient.put(`/sales-crm/accounts/${id}`, payload);
    return res.data?.data;
  },

  async reassign(id, payload) {
    const res = await axiosClient.patch(`/sales-crm/accounts/${id}/reassign`, payload);
    return res.data?.data;
  },

  async updateStatus(id, status) {
    const res = await axiosClient.patch(`/sales-crm/accounts/${id}/status`, { status });
    return res.data?.data;
  },

  async changeStatus(id, payload) {
    const res = await axiosClient.patch(`/sales-crm/accounts/${id}/change-status`, payload);
    return res.data?.data;
  },

  async savePoValue(id, poValue) {
    const res = await axiosClient.patch(`/sales-crm/accounts/${id}/po-value`, { poValue });
    return res.data?.data;
  },

  async remove(id) {
    const res = await axiosClient.delete(`/sales-crm/accounts/${id}`);
    return res.data;
  }
};

export default accountApi;
