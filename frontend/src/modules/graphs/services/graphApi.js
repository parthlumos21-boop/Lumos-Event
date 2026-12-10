import axiosClient from '../../../api/axiosClient';

const graphApi = {
  getDataSources: () => axiosClient.get('/graphs/data-sources').then((r) => r.data?.items || []),
  list: () => axiosClient.get('/graphs').then((r) => r.data?.items || []),
  getById: (id) => axiosClient.get(`/graphs/${id}`).then((r) => r.data?.item),
  create: (payload) => axiosClient.post('/graphs', payload).then((r) => r.data?.item),
  update: (id, payload) => axiosClient.put(`/graphs/${id}`, payload).then((r) => r.data?.item),
  remove: (id) => axiosClient.delete(`/graphs/${id}`).then((r) => r.data),
  preview: (payload) => axiosClient.post('/graphs/preview', payload).then((r) => r.data?.data),
  getData: (id) => axiosClient.get(`/graphs/${id}/data`).then((r) => r.data)
};

export default graphApi;
