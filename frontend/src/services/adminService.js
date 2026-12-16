import api from "./api";

export const getStats = () => api.get("/api/admin/stats");
export const getUsers = () => api.get("/api/admin/users");
export const getAllCampaignsAdmin = () => api.get("/api/admin/campaigns");
export const setCampaignStatus = (id, status) => api.put(`/api/admin/campaigns/${id}/status`, { status });
export const getAllTransactions = () => api.get("/api/admin/transactions");
