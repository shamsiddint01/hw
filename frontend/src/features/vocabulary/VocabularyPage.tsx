import { Bookmark } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { GlassCard } from '../../components/ui/GlassCard'
import { usePageTitle } from '../../hooks/usePageTitle'

export function VocabularyPage() {
  const { t } = useTranslation()
  usePageTitle(t('vocabulary.title'))

  return (
    <div className="page-stack">
      <PageHeading
        description={t('vocabulary.subtitle')}
        title={t('vocabulary.title')}
      />
      <GlassCard className="content-card">
        <EmptyState
          description={t('vocabulary.emptyDescription')}
          icon={<Bookmark size={25} strokeWidth={1.65} />}
          title={t('vocabulary.emptyTitle')}
        />
      </GlassCard>
    </div>
  )
}
