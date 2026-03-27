interface GPABadgeProps {
  gpa: number;
  size?: 'sm' | 'md' | 'lg';
}

function getGPAColor(gpa: number): string {
  if (gpa >= 3.5) return 'from-accent to-primary';
  if (gpa >= 2.5) return 'from-primary to-accent';
  return 'from-orange-500 to-orange-600';
}

export function GPABadge({ gpa, size = 'md' }: GPABadgeProps) {
  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
  };

  const textSizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-5xl',
  };

  const labelSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const colorClass = getGPAColor(gpa);

  return (
    <div className={`flex items-center justify-center rounded-full bg-gradient-to-br ${colorClass} p-1 ${sizeClasses[size]}`}>
      <div className="flex flex-col items-center justify-center w-full h-full rounded-full bg-card-bg">
        <div className={`font-bold bg-gradient-to-r ${colorClass} bg-clip-text text-transparent ${textSizeClasses[size]}`}>
          {gpa.toFixed(2)}
        </div>
        <div className={`font-medium text-text-secondary ${labelSizeClasses[size]}`}>GPA</div>
      </div>
    </div>
  );
}
