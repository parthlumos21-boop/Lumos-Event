import axiosClient from '../../../../api/axiosClient';

export const crmSharedApi = {
  async searchCustomers(q = '') {
    const res = await axiosClient.get('/sales-crm/customers/search', { params: { q } });
    return res.data?.items || [];
  },

  async getUserOptions() {
    const res = await axiosClient.get('/sales-crm/users/options');
    return res.data?.items || [];
  },

  async getActivities(entityType, entityId, tab = 'all') {
    const res = await axiosClient.get(`/sales-crm/activities/${entityType}/${entityId}`, {
      params: { tab }
    });
    return res.data?.items || [];
  },

  async addActivity(payload) {
    const res = await axiosClient.post('/sales-crm/activities', payload);
    return res.data?.data;
  },

  async getQuotations(entityType, entityId) {
    const res = await axiosClient.get(`/sales-crm/quotations/${entityType}/${entityId}`);
    return res.data?.items || [];
  },

  async createQuotation(payload) {
    const res = await axiosClient.post('/sales-crm/quotations', payload);
    return res.data?.data;
  },

  async downloadQuotationPDF(quotationId, quotationNumber = 'Quotation') {
    const res = await axiosClient.get(`/sales-crm/quotations/${quotationId}/pdf`, {
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${quotationNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async getReminders(params = {}) {
    const res = await axiosClient.get('/sales-crm/reminders', { params });
    return res.data?.items || [];
  },

  async createReminder(payload) {
    const res = await axiosClient.post('/sales-crm/reminders', payload);
    return res.data?.data;
  },

  async updateReminderStatus(id, status) {
    const res = await axiosClient.patch(`/sales-crm/reminders/${id}`, { status });
    return res.data?.data;
  },

  async sendMail(payload) {
    const res = await axiosClient.post('/sales-crm/mail/send', payload);
    return res.data?.data;
  }
};

export default crmSharedApi;
