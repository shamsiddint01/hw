import { useQuery } from '@tanstack/react-query'
import { Activity, CalendarDays, Clock3, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { GlassCard } from '../../components/ui/GlassCard'
import { Loading } from '../../components/ui/Loading'
import { StatCard } from '../../components/ui/StatCard'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listWords } from '../../services/dictionary'
import { listProgress } from '../../services/progress'

export function ReviewPlannerPage() {
  const { t } = useTranslation()
  usePageTitle(t('reviews.title'))
  const snapshot = useLearningSnapshot()

  if (snapshot.isPending) return <Loading label={t('common.loading')} />
  if (snapshot.error) {
    return (
      <FeatureLoadError
        description={snapshot.error.message}
        onRetry={snapshot.retry}
        title={t('reviews.title')}
      />
    )
  }
  const { progress } = snapshot.data
  const learningCount = progress.filter((item) => item.status === 'learning').length
  const newCount = progress.filter((item) => item.status === 'new').length

  return (
    <div className="page-stack">
      <PageHeading description={t('reviews.subtitle')} title={t('reviews.title')} />
      <section className="review-summary">
        <GlassCard className="review-summary__metric">
          <span className="stat-card__icon stat-card__icon--blue"><RotateCcw aria-hidden="true" size={18} /></span>
          <p>{t('reviews.learning')}</p>
          <strong>{learningCount}</strong>
        </GlassCard>
        <GlassCard className="review-summary__metric">
          <span className="stat-card__icon stat-card__icon--cyan"><Clock3 aria-hidden="true" size={18} /></span>
          <p>{t('reviews.new')}</p>
          <strong>{newCount}</strong>
        </GlassCard>
      </section>
      <GlassCard className="content-card review-empty">
        <EmptyState
          description={t('reviews.missingApi')}
          icon={<CalendarDays size={25} />}
          title={t('reviews.noSchedule')}
        />
        <Link className="text-link" to="/progress">{t('reviews.viewStatuses')}</Link>
      </GlassCard>
    </div>
  )
}

export function ActivityPage() {
  const { t } = useTranslation()
  usePageTitle(t('activity.title'))
  const snapshot = useLearningSnapshot()

  if (snapshot.isPending) return <Loading label={t('common.loading')} />
  if (snapshot.error) {
    return (
      <FeatureLoadError
        description={snapshot.error.message}
        onRetry={snapshot.retry}
        title={t('activity.title')}
      />
    )
  }
  const { progress, words } = snapshot.data
  const wordIds = new Set(words.map((word) => word.id))
  const currentStatuses = progress.filter((item) => wordIds.has(item.wordId))
  const mastered = currentStatuses.filter((item) => item.status === 'mastered').length

  return (
    <div className="page-stack">
      <PageHeading description={t('activity.subtitle')} title={t('activity.title')} />
      <section className="stat-grid activity-stats">
        <StatCard
          compact
          icon={Activity}
          label={t('activity.wordsInLibrary')}
          value={words.length}
        />
        <StatCard
          compact
          icon={Clock3}
          label={t('activity.currentlyTracked')}
          tone="green"
          value={currentStatuses.length}
        />
        <StatCard
          compact
          icon={RotateCcw}
          label={t('activity.currentlyMastered')}
          tone="cyan"
          value={mastered}
        />
      </section>
      <GlassCard className="content-card activity-empty">
        <EmptyState
          description={t('activity.missingApi')}
          icon={<Activity size={25} />}
          title={t('activity.noEvents')}
        />
        <Link className="text-link" to="/progress">{t('activity.viewCurrentStatus')}</Link>
      </GlassCard>
    </div>
  )
}

function useLearningSnapshot() {
  const progressQuery = useQuery({
    queryKey: ['learning-progress'],
    queryFn: ({ signal }) => listProgress(signal),
  })
  const wordsQuery = useQuery({
    queryKey: ['dictionary-words'],
    queryFn: ({ signal }) => listWords(signal),
  })
  const error = progressQuery.error ?? wordsQuery.error

  return {
    data: {
      progress: progressQuery.data ?? [],
      words: wordsQuery.data ?? [],
    },
    error,
    isPending: progressQuery.isPending || wordsQuery.isPending,
    retry: () => void Promise.all([progressQuery.refetch(), wordsQuery.refetch()]),
  }
}

function FeatureLoadError({
  description,
  onRetry,
  title,
}: {
  description: string
  onRetry: () => void
  title: string
}) {
  const { t } = useTranslation()
  return (
    <div className="page-stack">
      <PageHeading description={t('common.loadError')} title={title} />
      <GlassCard className="content-card">
        <ErrorState
          description={description}
          onRetry={onRetry}
          title={t('common.loadError')}
        />
      </GlassCard>
    </div>
  )
}
