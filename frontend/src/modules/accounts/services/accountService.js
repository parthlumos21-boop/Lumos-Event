import api from '../../../api/axiosClient';

const accountService = {
  listMyAccounts: async ({ search = '', status = 'all', page = 1, limit = 25 } = {}) => {
    const res = await api.get('/sales-crm/accounts/my', { params: { search, status, page, limit } });
    return res.data;
  },

  searchAccounts: async ({ search = '', status = 'all', page = 1, limit = 25 } = {}) => {
    const res = await api.get('/sales-crm/accounts/search', { params: { search, status, page, limit } });
    return res.data;
  },

  getById: async (id) => {
    const res = await api.get(`/sales-crm/accounts/${id}`);
    return res.data;
  },

  reassign: async (id, payload) => {
    const res = await api.patch(`/sales-crm/accounts/${id}/reassign`, payload);
    return res.data;
  },

  updateStatus: async (id, status) => {
    const res = await api.patch(`/sales-crm/accounts/${id}/status`, { status });
    return res.data;
  },

  changeStatus: async (id, payload) => {
    const res = await api.patch(`/sales-crm/accounts/${id}/change-status`, payload);
    return res.data;
  },

  savePoValue: async (id, poValue) => {
    const res = await api.patch(`/sales-crm/accounts/${id}/po-value`, { poValue });
    return res.data;
  },

  getOwnershipHistory: async (id) => {
    const res = await api.get(`/sales-crm/accounts/${id}/ownership-history`);
    return res.data;
  },

  getUserOptions: async () => {
    const res = await api.get('/sales-crm/users/options');
    return res.data?.items || res.data?.data || [];
  }
};

export default accountService;
