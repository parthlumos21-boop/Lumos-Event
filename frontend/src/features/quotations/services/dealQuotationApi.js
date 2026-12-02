import axiosClient from '../../../api/axiosClient';

export const dealQuotationApi = {
  async list(params = {}) {
    const res = await axiosClient.get('/quotations/deals', { params });
    return res.data?.data;
  }
};

export default dealQuotationApi;
