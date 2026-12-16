import api from "./api";

export const getCampaignExpenses = (campaignId) => api.get(`/api/expenses/campaign/${campaignId}`);
export const addExpense = (data) => api.post("/api/expenses", data);
export const deleteExpense = (id) => api.delete(`/api/expenses/${id}`);
