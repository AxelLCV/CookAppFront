import './ProgressBars.css';

/** One bar per step, filled up to the current one. */
export function ProgressBars({ label, total, done }: { label: string; total: number; done: number }) {
  return (
    <div role="img" aria-label={label} className="progress-bars">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={index < done ? 'progress-bar-done' : undefined} />
      ))}
    </div>
  );
}
