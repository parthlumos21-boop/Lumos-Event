import axiosClient from '../../../api/axiosClient';

export const userGroupApi = {
  async list(params = {}) {
    const res = await axiosClient.get('/user-groups', { params });
    return res.data;
  },
  async getById(id) {
    const res = await axiosClient.get(`/user-groups/${id}`);
    return res.data?.data;
  },
  async create(payload) {
    const res = await axiosClient.post('/user-groups', payload);
    return res.data?.data;
  },
  async update(id, payload) {
    const res = await axiosClient.put(`/user-groups/${id}`, payload);
    return res.data?.data;
  },
  async getMembers(id) {
    const res = await axiosClient.get(`/user-groups/${id}/members`);
    return res.data?.items || [];
  },
  async addMembers(id, userIds) {
    await axiosClient.post(`/user-groups/${id}/members`, { userIds });
  },
  async removeMember(id, userId) {
    await axiosClient.delete(`/user-groups/${id}/members/${userId}`);
  },
  async updateStatus(id, status) {
    await axiosClient.patch(`/user-groups/${id}/status`, { status });
  },
  async getEligibleUsers() {
    const res = await axiosClient.get('/sales-crm/users/options');
    return res.data?.items || res.data?.data || [];
  }
};

export const teamViewApi = {
  async getBoard() {
    const res = await axiosClient.get('/team-view/board');
    return res.data?.items || [];
  },
  async getGroups() {
    const res = await axiosClient.get('/team-view/groups');
    return res.data?.items || [];
  },
  async getGroupMembers(groupId) {
    const res = await axiosClient.get(`/team-view/groups/${groupId}/members`);
    return res.data?.items || [];
  }
};
