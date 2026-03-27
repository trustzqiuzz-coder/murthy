import { Course } from '@/lib/gpa';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';

interface CourseCardProps {
  course: Course;
  onEdit?: (course: Course) => void;
  onDelete?: (courseId: string) => void;
  compact?: boolean;
}

function getScoreStatus(score: number): 'weak' | 'average' | 'strong' {
  if (score < 50) return 'weak';
  if (score >= 70) return 'strong';
  return 'average';
}

export function CourseCard({
  course,
  onEdit,
  onDelete,
  compact = false,
}: CourseCardProps) {
  const status = getScoreStatus(course.score);
  const percentage = (course.score / 100) * 100;

  if (compact) {
    return (
      <div className="card group">
          <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <div className="p-2 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg">
              <span className="text-xl">📖</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-text-primary">{course.code}</p>
              <p className="text-sm text-text-secondary">{course.units} unit{course.units !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>
        <div className="mt-3 pt-3 border-t border-neutral-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-lg font-bold text-primary">{course.score}/100</span>
          </div>
          <ProgressBar value={course.score} max={100} showLabel={false} />
        </div>
      </div>
    );
  }

  return (
    <div className="card group hover:shadow-lg hover:scale-105 transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-3 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg group-hover:from-primary/20 group-hover:to-accent/20 transition-colors">
            <span className="text-2xl">📖</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-text-primary text-lg">{course.code}</h3>
            <p className="text-sm text-text-secondary">{course.units} unit{course.units !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Score Display */}
      <div className="mb-4 p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl">
        <p className="text-xs text-text-secondary font-medium mb-1 uppercase tracking-wide">Score</p>
        <p className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          {course.score}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <p className="text-xs font-medium text-text-secondary">Progress</p>
          <p className="text-xs font-semibold text-primary">{percentage.toFixed(0)}%</p>
        </div>
        <ProgressBar value={course.score} max={100} showLabel={false} />
      </div>

      {/* Actions */}
      {(onEdit || onDelete) && (
        <div className="flex gap-2 pt-3 border-t border-neutral-100">
          {onEdit && (
            <button
              onClick={() => onEdit(course)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 btn-primary hover:shadow-md text-sm rounded-lg"
            >
              ✏️ Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(course.id)}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg hover:bg-red-50 text-status-weak transition-colors text-sm font-medium"
            >
              🗑️ Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
