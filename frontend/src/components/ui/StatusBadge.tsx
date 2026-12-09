import type { LearningStatus } from '../../services/progress'

interface StatusBadgeProps {
  status: LearningStatus
  label: string
}

export function StatusBadge({ label, status }: StatusBadgeProps) {
  return <span className={`status-badge status-badge--${status}`}>{label}</span>
}
