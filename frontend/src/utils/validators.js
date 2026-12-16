export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v ?? "");

export const passwordError = (v) =>
  !v || v.length < 8 ? "Use at least 8 characters" : null;

export const amountError = (v, min = 1) => {
  const n = Number(v);
  if (!v || Number.isNaN(n)) return "Enter an amount";
  if (n < min) return `Enter at least ${min}`;
  return null;
};

/** Pulls the most useful message out of an API error. */
export const errorMessage = (err, fallback = "Something went wrong. Please try again.") => {
  const data = err?.response?.data;
  if (data?.fieldErrors) return Object.values(data.fieldErrors)[0];
  return data?.message || (err?.request && !err?.response ? "Cannot reach the server" : fallback);
};
