import type { LucideIcon } from 'lucide-react'
import { GlassCard } from './GlassCard'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  tone?: 'blue' | 'cyan' | 'green' | 'purple'
  caption?: string
  compact?: boolean
}

export function StatCard({
  caption,
  compact = false,
  icon: Icon,
  label,
  tone = 'blue',
  value,
}: StatCardProps) {
  return (
    <GlassCard className={`stat-card${compact ? ' stat-card--compact' : ''}`}>
      <div className={`stat-card__icon stat-card__icon--${tone}`}>
        <Icon aria-hidden="true" size={compact ? 18 : 19} />
      </div>
      <p>{label}</p>
      <strong>{value}</strong>
      {caption && <span className="stat-card__caption">{caption}</span>}
    </GlassCard>
  )
}
