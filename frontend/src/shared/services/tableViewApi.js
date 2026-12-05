import axiosClient from '../../api/axiosClient';

function baseUrl(moduleKey, scope) {
  return scope === 'admin'
    ? `/admin/${moduleKey}/table-views`
    : `/${moduleKey}/table-views`;
}

export const tableViewApi = {
  async list(moduleKey, scope) {
    const res = await axiosClient.get(baseUrl(moduleKey, scope));
    return res.data?.items || res.data?.data || [];
  },

  async create(moduleKey, scope, payload) {
    const res = await axiosClient.post(baseUrl(moduleKey, scope), payload);
    return res.data?.data;
  },

  async update(moduleKey, scope, id, payload) {
    const res = await axiosClient.put(`${baseUrl(moduleKey, scope)}/${id}`, payload);
    return res.data?.data;
  },

  async remove(moduleKey, scope, id) {
    const res = await axiosClient.delete(`${baseUrl(moduleKey, scope)}/${id}`);
    return res.data;
  },

  async setDefault(moduleKey, scope, id) {
    const res = await axiosClient.put(`${baseUrl(moduleKey, scope)}/${id}/default`);
    return res.data?.data;
  }
};

export default tableViewApi;
