import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { GlassCard } from '../../components/ui/GlassCard'
import { usePageTitle } from '../../hooks/usePageTitle'

export function ProfilePage() {
  const { t } = useTranslation()
  usePageTitle(t('profile.title'))

  return (
    <div className="page-stack">
      <PageHeading
        description={t('profile.subtitle')}
        title={t('profile.title')}
      />
      <GlassCard className="content-card">
        <EmptyState
          description={t('profile.emptyDescription')}
          icon={<UserRound size={25} strokeWidth={1.65} />}
          title={t('profile.emptyTitle')}
        />
      </GlassCard>
    </div>
  )
}
