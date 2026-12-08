import { LoaderCircle } from 'lucide-react'

interface LoadingProps {
  label: string
}

export function Loading({ label }: LoadingProps) {
  return (
    <div aria-label={label} aria-live="polite" className="loading" role="status">
      <LoaderCircle aria-hidden="true" className="loading__spinner" size={22} />
      <span>{label}</span>
    </div>
  )
}
