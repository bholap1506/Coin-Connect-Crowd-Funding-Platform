import api from "./api";

export const getAllCampaigns = (params) => api.get("/api/campaigns", { params });
export const getCampaignById = (id) => api.get(`/api/campaigns/${id}`);
export const getMyCampaigns = () => api.get("/api/campaigns/my");
export const createCampaign = (data) => api.post("/api/campaigns", data);
export const updateCampaign = (id, data) => api.put(`/api/campaigns/${id}`, data);
export const closeCampaign = (id) => api.put(`/api/campaigns/${id}/close`);
export const deleteCampaign = (id) => api.delete(`/api/campaigns/${id}`);
