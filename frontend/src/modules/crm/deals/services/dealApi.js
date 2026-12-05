import axiosClient from '../../../../api/axiosClient';

export const dealApi = {
  async create(payload) {
    const res = await axiosClient.post('/sales-crm/deals', payload);
    return res.data?.data;
  },

  async list(params = {}, onlyMine = false, signal = undefined) {
    const endpoint = onlyMine ? '/sales-crm/deals/my' : '/sales-crm/deals';
    const res = await axiosClient.get(endpoint, { params, signal });
    return res.data;
  },

  async getFilterOptions(params = {}, signal = undefined) {
    const res = await axiosClient.get('/sales-crm/deals/filter-options', { params, signal });
    return res.data?.data || {};
  },

  async getById(id) {
    const res = await axiosClient.get(`/sales-crm/deals/${id}`);
    return res.data;
  },

  async update(id, payload) {
    const res = await axiosClient.put(`/sales-crm/deals/${id}`, payload);
    return res.data?.data;
  },

  async reassign(id, payload) {
    const res = await axiosClient.patch(`/sales-crm/deals/${id}/reassign`, payload);
    return res.data?.data;
  },

  async convertToPO(id, payload) {
    const res = await axiosClient.patch(`/sales-crm/deals/${id}/convert-to-po`, payload);
    return res.data?.data;
  }
};

export default dealApi;
