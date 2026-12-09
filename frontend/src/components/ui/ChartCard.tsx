import type { ReactNode } from 'react'
import { GlassCard } from './GlassCard'

interface ChartCardProps {
  eyebrow: string
  title: string
  icon?: ReactNode
  tone?: 'blue' | 'cyan'
  className?: string
  children: ReactNode
}

export function ChartCard({
  children,
  className = '',
  eyebrow,
  icon,
  title,
  tone = 'blue',
}: ChartCardProps) {
  return (
    <GlassCard className={`dashboard-panel ${className}`}>
      <div className="panel-heading">
        <div>
          <p className="panel-eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
        </div>
        {icon && (
          <span className={`panel-icon${tone === 'cyan' ? ' panel-icon--cyan' : ''}`}>
            {icon}
          </span>
        )}
      </div>
      {children}
    </GlassCard>
  )
}
