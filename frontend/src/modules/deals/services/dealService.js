import api from '../../../api/axiosClient';

const dealService = {
  listMyDeals: async ({ search = '', status = 'all', page = 1, limit = 25 } = {}) => {
    const res = await api.get('/sales-crm/deals/my', { params: { search, status, page, limit } });
    return res.data;
  },

  searchDeals: async ({ search = '', status = 'all', page = 1, limit = 25 } = {}) => {
    const res = await api.get('/sales-crm/deals/search', { params: { search, status, page, limit } });
    return res.data;
  },

  getById: async (id) => {
    const res = await api.get(`/sales-crm/deals/${id}`);
    return res.data;
  },

  updateStatus: async (id, statusOrPayload) => {
    const body = typeof statusOrPayload === 'string' ? { status: statusOrPayload } : statusOrPayload;
    const res = await api.patch(`/sales-crm/deals/${id}/status`, body);
    return res.data;
  },

  changeStatus: async (id, payload) => {
    const res = await api.patch(`/sales-crm/deals/${id}/change-status`, payload);
    return res.data;
  },

  savePoValue: async (id, poValue) => {
    const res = await api.patch(`/sales-crm/deals/${id}/po-value`, { poValue });
    return res.data;
  },

  reassign: async (id, payload) => {
    const res = await api.patch(`/sales-crm/deals/${id}/reassign`, payload);
    return res.data;
  },

  deleteDeal: async (id) => {
    const res = await api.delete(`/sales-crm/deals/${id}`);
    return res.data;
  },

  addReminder: async (payload) => {
    const res = await api.post('/sales-crm/reminders', payload);
    return res.data;
  },

  getUserOptions: async () => {
    const res = await api.get('/sales-crm/users/options');
    return res.data?.items || res.data?.data || [];
  }
};

export default dealService;
