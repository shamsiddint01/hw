import { useQuery } from '@tanstack/react-query'
import { Activity, ArrowRight, BookOpen, Check, Clock3, Layers3 } from 'lucide-react'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/layout/PageHeading'
import { ErrorState } from '../../components/ui/ErrorState'
import { GlassCard } from '../../components/ui/GlassCard'
import { ChartCard } from '../../components/ui/ChartCard'
import { Loading } from '../../components/ui/Loading'
import { StatCard } from '../../components/ui/StatCard'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listProgress } from '../../services/progress'
import { listWords } from '../../services/dictionary'

export function DashboardPage() {
  const { t, i18n } = useTranslation()
  const [date] = useState(() =>
    new Intl.DateTimeFormat(i18n.resolvedLanguage, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date()),
  )
  usePageTitle(t('dashboard.title'))

  const overview = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: async ({ signal }) => {
      const [words, progress] = await Promise.all([
        listWords(signal),
        listProgress(signal),
      ])
      return { words, progress }
    },
  })

  if (overview.isPending) {
    return <Loading label={t('common.loading')} />
  }

  if (overview.isError) {
    return (
      <div className="page-stack">
        <PageHeading description={t('dashboard.subtitle')} title={t('dashboard.title')} />
        <GlassCard className="content-card">
          <ErrorState
            description={overview.error.message}
            onRetry={() => void overview.refetch()}
            title={t('common.loadError')}
          />
        </GlassCard>
      </div>
    )
  }

  const { words, progress } = overview.data
  const progressByWord = new Map(progress.map((item) => [item.wordId, item.status]))
  const mastered = words.filter(
    (word) => progressByWord.get(word.id) === 'mastered',
  ).length
  const learning = words.filter(
    (word) => progressByWord.get(word.id) === 'learning',
  ).length
  const newWords = words.filter(
    (word) => progressByWord.get(word.id) === 'new',
  ).length
  const unstarted = words.filter((word) => !progressByWord.has(word.id)).length
  const tracked = mastered + learning + newWords + unstarted
  const trackedCount = mastered + learning + newWords
  const masteredPercent = tracked === 0 ? 0 : Math.round((mastered / tracked) * 100)
  const progressRingStyle: CSSProperties & { '--progress': string } = {
    '--progress': `${masteredPercent}%`,
  }
  const distribution = [
    { key: 'mastered', count: mastered, color: '#19d6a0' },
    { key: 'learning', count: learning, color: '#268cff' },
    { key: 'new', count: newWords, color: '#29d9ff' },
    { key: 'unstarted', count: unstarted, color: '#31445e' },
  ]
  const stats = [
    { label: t('dashboard.totalWords'), value: words.length, icon: BookOpen, tone: 'blue' },
    { label: t('dashboard.mastered'), value: mastered, icon: Check, tone: 'green' },
    { label: t('dashboard.learning'), value: learning, icon: Activity, tone: 'cyan' },
    { label: t('dashboard.newWords'), value: newWords + unstarted, icon: Clock3, tone: 'purple' },
  ] as const

  return (
    <div className="page-stack dashboard-page">
      <div className="dashboard-heading">
        <PageHeading description={t('dashboard.subtitle')} title={t('dashboard.title')} />
        {date && <span className="dashboard-date">{date}</span>}
      </div>

      <section aria-label={t('dashboard.overview')} className="stat-grid">
        {stats.map(({ icon: Icon, label, tone, value }) => (
          <StatCard
            caption={t('dashboard.fromLibrary')}
            icon={Icon}
            key={label}
            label={label}
            tone={tone}
            value={value.toLocaleString(i18n.resolvedLanguage)}
          />
        ))}
      </section>

      <section className="dashboard-grid">
        <ChartCard
          className="learning-panel"
          eyebrow={t('dashboard.learningSummary')}
          icon={<Layers3 aria-hidden="true" size={18} />}
          title={t('dashboard.vocabularyProgress')}
        >
          {words.length === 0 ? (
            <div className="inline-empty">
              <BookOpen aria-hidden="true" size={22} />
              <p>{t('dashboard.noWords')}</p>
            </div>
          ) : (
            <div className="progress-overview">
              <div
                aria-label={t('dashboard.masteredPercent', { percent: masteredPercent })}
                className="progress-ring"
                role="img"
                style={progressRingStyle}
              >
                <div>
                  <strong>{masteredPercent}%</strong>
                  <span>{t('dashboard.mastered')}</span>
                </div>
              </div>
              <div className="distribution-list">
                {distribution.map(({ color, count, key }) => (
                  <div className="distribution-row" key={key}>
                    <span className="distribution-dot" style={{ background: color }} />
                    <span>{t(`dashboard.status.${key}`)}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="panel-footer">
            <Link className="text-link" to="/progress">
              {t('dashboard.viewProgress')} <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
        </ChartCard>

        <ChartCard
          className="next-step-panel"
          eyebrow={t('dashboard.keepGoing')}
          icon={<Activity aria-hidden="true" size={18} />}
          title={t('dashboard.nextStep')}
          tone="cyan"
        >
          <p className="next-step-copy">{t('dashboard.nextStepDescription')}</p>
          <div className="next-step-metric">
            <span>{t('dashboard.wordsTracked')}</span>
            <strong>{trackedCount} <small>/ {words.length}</small></strong>
          </div>
          <div aria-label={`${trackedCount} / ${words.length}`} className="linear-progress">
            <span style={{ width: `${words.length ? (trackedCount / words.length) * 100 : 0}%` }} />
          </div>
          <div className="panel-actions">
            <Link className="button button--primary" to="/dictionary">
              <BookOpen aria-hidden="true" size={17} /> {t('dashboard.openDictionary')}
            </Link>
            <Link className="button button--secondary" to="/vocabulary">
              {t('dashboard.myLists')} <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
        </ChartCard>
      </section>

      <p className="data-note">{t('dashboard.dataNote')}</p>
    </div>
  )
}
