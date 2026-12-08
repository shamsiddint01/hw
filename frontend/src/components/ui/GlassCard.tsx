import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export function GlassCard({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn('glass-card', className)} {...props}>
      {children}
    </section>
  )
}
