const tones = {
  ACTIVE: "bg-tide-light text-tide-dark",
  SUCCESS: "bg-tide-light text-tide-dark",
  COMPLETED: "bg-saffron-light text-saffron-dark",
  PENDING: "bg-saffron-light text-saffron-dark",
  CLOSED: "bg-ink/10 text-ink/70",
  FAILED: "bg-danger-light text-danger",
};

const labels = { ACTIVE: "Active", COMPLETED: "Goal reached", CLOSED: "Closed", SUCCESS: "Paid", PENDING: "Pending", FAILED: "Failed" };

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[status] ?? tones.CLOSED}`}>
      {labels[status] ?? status}
    </span>
  );
}
