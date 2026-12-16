const tones = {
  error: "border-danger/30 bg-danger-light text-danger",
  success: "border-tide/30 bg-tide-light text-tide-dark",
  info: "border-rule bg-white text-ink",
};

export default function Alert({ tone = "error", children }) {
  if (!children) return null;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-md border px-3 py-2 text-sm ${tones[tone]}`}>
      {children}
    </div>
  );
}
