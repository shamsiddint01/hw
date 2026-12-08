import { AlertCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'

interface ErrorStateProps {
  title: string
  description: string
  onRetry?: () => void
}

export function ErrorState({
  description,
  onRetry,
  title,
}: ErrorStateProps) {
  const { t } = useTranslation()

  return (
    <div aria-live="assertive" className="error-state" role="alert">
      <div aria-hidden="true" className="error-state__icon">
        <AlertCircle size={22} />
      </div>
      <h2 className="empty-state__title">{title}</h2>
      <p className="empty-state__description">{description}</p>
      {onRetry && (
        <Button className="error-state__action" onClick={onRetry} variant="secondary">
          {t('common.retry')}
        </Button>
      )}
    </div>
  )
}
