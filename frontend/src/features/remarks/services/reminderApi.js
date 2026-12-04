import axiosClient from '../../../api/axiosClient';

export const reminderApi = {
  async list(params = {}) {
    const res = await axiosClient.get('/reminders', { params });
    return res.data?.items || [];
  },

  async update(reminderId, payload) {
    const res = await axiosClient.put(`/reminders/${reminderId}`, payload);
    return res.data?.data;
  },

  async complete(reminderId) {
    const res = await axiosClient.put(`/reminders/${reminderId}/complete`);
    return res.data?.data;
  }
};

export default reminderApi;
