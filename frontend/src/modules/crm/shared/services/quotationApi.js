import axiosClient from '../../../../api/axiosClient';

export const quotationApi = {
  async resolveContext(payload) {
    const res = await axiosClient.post('/quotations/context', payload);
    return res.data?.data;
  },

  async getRevisionContext(id) {
    const res = await axiosClient.get(`/quotations/${id}/revision-context`);
    return res.data?.data;
  },

  async approveRevision(quotationId, revisionId, remarks = '') {
    const res = await axiosClient.post(`/quotations/${quotationId}/revisions/${revisionId}/approve`, { remarks });
    return res.data?.data;
  },

  async rejectRevision(quotationId, revisionId, remarks = '') {
    const res = await axiosClient.post(`/quotations/${quotationId}/revisions/${revisionId}/reject`, { remarks });
    return res.data?.data;
  },

  async create(payload) {
    const res = await axiosClient.post('/quotations', payload);
    return res.data?.data;
  },

  async update(id, payload) {
    const res = await axiosClient.put(`/quotations/${id}`, payload);
    return res.data?.data;
  },

  async getRevisions(id) {
    const res = await axiosClient.get(`/quotations/${id}/revisions`);
    return res.data?.items || [];
  },

  async createRevision(id, payload) {
    const res = await axiosClient.post(`/quotations/${id}/revisions`, payload);
    return res.data?.data;
  },

  async updateStatus(id, status) {
    const res = await axiosClient.patch(`/quotations/${id}/status`, { status });
    return res.data?.data;
  },

  async getRevisionSnapshot(quotationId, revisionId) {
    const res = await axiosClient.get(`/quotations/${quotationId}/revisions/${revisionId}`);
    return res.data?.data;
  },

  async listAttachments(quotationId, revisionId) {
    const res = await axiosClient.get(`/quotations/${quotationId}/attachments`, {
      params: revisionId ? { revisionId } : undefined
    });
    return res.data?.items || res.data?.data || [];
  },

  async uploadAttachment(quotationId, file, revisionId, onProgress) {
    const fd = new FormData();
    fd.append('file', file);
    if (revisionId) fd.append('revisionId', revisionId);
    const res = await axiosClient.post(`/quotations/${quotationId}/attachments`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      }
    });
    return res.data?.data;
  },

  async deleteAttachment(quotationId, attachmentId) {
    const res = await axiosClient.delete(`/quotations/${quotationId}/attachments/${attachmentId}`);
    return res.data;
  },

  async getById(id) {
    const res = await axiosClient.get(`/quotations/${id}`);
    return res.data?.data;
  },

  async clone(id) {
    const res = await axiosClient.post(`/quotations/${id}/clone`);
    return res.data?.data;
  },

  async remove(id) {
    const res = await axiosClient.delete(`/quotations/${id}`);
    return res.data;
  },

  async downloadPdf(id, quotationNumber = 'quotation') {
    const res = await axiosClient.get(`/quotations/${id}/pdf`, { responseType: 'blob' });
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${String(quotationNumber || id).replace(/\//g, '-')}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }
};

export default quotationApi;
