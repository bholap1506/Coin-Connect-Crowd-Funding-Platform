export default function Loader({ label = "Loading" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink/60" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-rule border-t-tide" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
