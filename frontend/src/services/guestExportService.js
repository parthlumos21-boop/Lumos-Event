import axiosClient from '../api/axiosClient';

export const guestExportService = {
  async getFilterOptions() {
    const response = await axiosClient.get('/guests/export/filter-options');
    return response.data?.options || {};
  },

  async getMatchingCount(filters) {
    const response = await axiosClient.post('/guests/export/count', { filters });
    return response.data?.count ?? 0;
  },

  async generateReport({ filters, columns, format, options }) {
    const response = await axiosClient.post(
      '/guests/export/generate',
      { filters, columns, format, options },
      { responseType: 'blob' }
    );

    const contentDisposition = response.headers['content-disposition'];
    const ext = format === 'pdf' ? 'pdf' : 'xlsx';
    let filename = `Lumos_Guest_Report_${new Date().toISOString().slice(0, 10)}.${ext}`;

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^";\n]+)"?/);
      if (match && match[1]) {
        filename = match[1];
      }
    }

    const mimeType =
      format === 'pdf'
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    const url = window.URL.createObjectURL(new Blob([response.data], { type: mimeType }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
};

export default guestExportService;
