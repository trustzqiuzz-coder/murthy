'use client';

interface StatusBadgeProps {
  status: 'weak' | 'average' | 'strong';
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({ status, showIcon = true, className = '' }: StatusBadgeProps) {
  const baseClass = `status-${status}`;
  
  const getIcon = () => {
    if (!showIcon) return null;
    if (status === 'weak') return '📉';
    if (status === 'average') return '➖';
    if (status === 'strong') return '📈';
  };

  const getLabel = () => {
    if (status === 'weak') return 'Weak';
    if (status === 'average') return 'Average';
    if (status === 'strong') return 'Strong';
  };

  return (
    <span className={`${baseClass} ${className}`}>
      <span className="inline-block mr-1">{getIcon()}</span>
      {getLabel()}
    </span>
  );
}
