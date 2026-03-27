'use client';

interface ProgressBarProps {
  value: number;
  max: number;
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({ value, max, showLabel = true, className = '' }: ProgressBarProps) {
  const percentage = Math.round((value / max) * 100);

  return (
    <div className={className}>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${percentage}%` }} />
      </div>
      {showLabel && (
        <p className="mt-1 text-xs text-text-secondary">
          {value} / {max}
        </p>
      )}
    </div>
  );
}
