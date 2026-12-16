export default function ProgressBar({ percent = 0, label }) {
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-rule"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label ?? "Funding progress"}
    >
      <div className="h-full rounded-full bg-saffron transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}
