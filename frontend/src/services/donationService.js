import api from "./api";

export const donate = (data) => api.post("/api/donations", data);
export const getMyDonations = () => api.get("/api/donations/my");
export const getCampaignDonations = (campaignId) => api.get(`/api/donations/campaign/${campaignId}`);
export const getMyTransactions = () => api.get("/api/transactions/my");
