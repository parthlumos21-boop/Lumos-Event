import axiosClient from '../../../api/axiosClient';

export const calendarApi = {
  async list(params = {}) {
    const res = await axiosClient.get('/calendar', { params });
    return res.data?.items || [];
  },
  async create(payload) {
    const res = await axiosClient.post('/calendar', payload);
    return res.data?.data;
  },
  async updateStatus(id, status) {
    await axiosClient.patch(`/calendar/${id}/status`, { status });
  }
};

export default calendarApi;
