import axiosClient from '../../../api/axiosClient';

const BASE = '/v1/communication-activities';

const communicationActivityApi = {
  list: (params = {}) => axiosClient.get(BASE, { params }).then((r) => r.data),
  getById: (id) => axiosClient.get(`${BASE}/${id}`).then((r) => r.data),
  getThread: (id) => axiosClient.get(`${BASE}/${id}/thread`).then((r) => r.data),
  create: (payload) => axiosClient.post(BASE, payload).then((r) => r.data),
  reply: (id, content) =>
    axiosClient.post(`${BASE}/${id}/replies`, { content }).then((r) => r.data),
  remove: (id) => axiosClient.delete(`${BASE}/${id}`).then((r) => r.data)
};

export default communicationActivityApi;
