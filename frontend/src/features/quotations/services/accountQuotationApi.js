import axiosClient from '../../../api/axiosClient';

export const accountQuotationApi = {
  async list(params = {}) {
    const res = await axiosClient.get('/quotations/accounts', { params });
    return res.data?.data;
  }
};

export default accountQuotationApi;
