import axiosClient from '../../../api/axiosClient';

export const accountRevisionApi = {
  async getHistory(quotationId) {
    const res = await axiosClient.get(`/quotations/accounts/${quotationId}/revisions`);
    return res.data?.data;
  }
};

export default accountRevisionApi;
