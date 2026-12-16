const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatCurrency = (value) => inr.format(Number(value ?? 0));

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

export const daysLeft = (endDate) => {
  if (!endDate) return null;
  const end = new Date(endDate + "T23:59:59");
  return Math.max(0, Math.ceil((end - new Date()) / 86400000));
};
