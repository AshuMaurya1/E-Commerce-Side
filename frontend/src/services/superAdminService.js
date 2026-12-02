import { api } from './api';

export const superAdminService = {
  async getAdmins(params = {}) {
    const res = await api.get('/superadmin/admins', { params });
    return res.data.data;
  },

  async getAdmin(id) {
    const res = await api.get(`/superadmin/admins/${id}`);
    return res.data.data;
  },

  async createAdmin(payload) {
    const res = await api.post('/superadmin/admins', payload);
    return res.data.data;
  },

  async updateAdminStatus(id, status, reason = '') {
    const res = await api.patch(`/superadmin/admins/${id}/status`, { status, reason });
    return res.data.data;
  },

  async resetAdminPassword(id, newPassword) {
    const res = await api.put(`/superadmin/admins/${id}/reset-password`, { newPassword });
    return res.data;
  },

  async getAuditLogs(params = {}) {
    const res = await api.get('/superadmin/audit-logs', { params });
    return res.data.data;
  },
};
