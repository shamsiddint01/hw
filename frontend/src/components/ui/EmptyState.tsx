import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
}

export function EmptyState({
  description,
  icon,
  title,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div aria-hidden="true" className="empty-state__icon">
        {icon}
      </div>
      <h2 className="empty-state__title">{title}</h2>
      <p className="empty-state__description">{description}</p>
    </div>
  )
}
