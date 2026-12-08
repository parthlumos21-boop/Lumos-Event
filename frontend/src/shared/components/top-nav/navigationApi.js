import axiosClient from '../../../api/axiosClient';

const BASE_URL = '/navigation-views';

export const navigationApi = {
  async listForCurrentUser() {
    const res = await axiosClient.get(BASE_URL);
    return res.data?.items || res.data?.data || [];
  },

  async create(payload) {
    const res = await axiosClient.post(BASE_URL, payload);
    return res.data?.data;
  },

  async update(id, payload) {
    const res = await axiosClient.put(`${BASE_URL}/${id}`, payload);
    return res.data?.data;
  },

  async reorder(items) {
    await axiosClient.put(`${BASE_URL}/reorder`, items);
  },

  async remove(id) {
    await axiosClient.delete(`${BASE_URL}/${id}`);
  }
};

export default navigationApi;
