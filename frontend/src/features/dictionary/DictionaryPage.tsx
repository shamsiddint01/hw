import { BookOpen, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { GlassCard } from '../../components/ui/GlassCard'
import { usePageTitle } from '../../hooks/usePageTitle'

export function DictionaryPage() {
  const { t } = useTranslation()
  usePageTitle(t('dictionary.title'))

  return (
    <div className="page-stack">
      <PageHeading
        description={t('dictionary.subtitle')}
        title={t('dictionary.title')}
      />
      <GlassCard className="content-card">
        <div aria-hidden="true" className="content-card__corner-icon">
          <Search size={19} />
        </div>
        <EmptyState
          description={t('dictionary.emptyDescription')}
          icon={<BookOpen size={25} strokeWidth={1.65} />}
          title={t('dictionary.emptyTitle')}
        />
      </GlassCard>
    </div>
  )
}
