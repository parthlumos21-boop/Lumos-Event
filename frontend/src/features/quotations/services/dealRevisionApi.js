import axiosClient from '../../../api/axiosClient';

export const dealRevisionApi = {
  async getHistory(quotationId) {
    const res = await axiosClient.get(`/quotations/deals/${quotationId}/revisions`);
    return res.data?.data;
  }
};

export default dealRevisionApi;
