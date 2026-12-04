import axiosClient from '../../../api/axiosClient';

export const remarkApi = {
  async create(payload) {
    const res = await axiosClient.post('/remarks', payload);
    return res.data?.data;
  },

  async getAccountRemarks(accountId, page = 1, limit = 15) {
    const res = await axiosClient.get(`/remarks/account/${accountId}`, { params: { page, limit } });
    return res.data?.data;
  },

  async getDealRemarks(dealId, page = 1, limit = 15) {
    const res = await axiosClient.get(`/remarks/deal/${dealId}`, { params: { page, limit } });
    return res.data?.data;
  },

  async update(remarkId, content) {
    const res = await axiosClient.put(`/remarks/${remarkId}`, { content });
    return res.data?.data;
  }
};

export default remarkApi;
