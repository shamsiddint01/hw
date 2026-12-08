import { Activity } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { GlassCard } from '../../components/ui/GlassCard'
import { usePageTitle } from '../../hooks/usePageTitle'

export function ProgressPage() {
  const { t } = useTranslation()
  usePageTitle(t('progress.title'))

  return (
    <div className="page-stack">
      <PageHeading
        description={t('progress.subtitle')}
        title={t('progress.title')}
      />
      <GlassCard className="content-card">
        <EmptyState
          description={t('progress.emptyDescription')}
          icon={<Activity size={25} strokeWidth={1.65} />}
          title={t('progress.emptyTitle')}
        />
      </GlassCard>
    </div>
  )
}
