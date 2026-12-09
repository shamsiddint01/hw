import { ArrowRight, BookOpen, CircleHelp, Layers3, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/layout/PageHeading'
import { GlassCard } from '../../components/ui/GlassCard'
import { usePageTitle } from '../../hooks/usePageTitle'

const guides = [
  { key: 'dictionary', icon: BookOpen, to: '/dictionary' },
  { key: 'progress', icon: CircleHelp, to: '/progress' },
  { key: 'collections', icon: Layers3, to: '/vocabulary' },
  { key: 'account', icon: UserRound, to: '/profile' },
] as const

export function HelpPage() {
  const { t } = useTranslation()
  usePageTitle(t('help.title'))

  return (
    <div className="page-stack">
      <PageHeading description={t('help.subtitle')} title={t('help.title')} />

      <section aria-label={t('help.gettingStarted')} className="help-grid">
        {guides.map(({ icon: Icon, key, to }, index) => (
          <GlassCard className="help-card" key={key}>
            <span className="help-card__number">{String(index + 1).padStart(2, '0')}</span>
            <span className="help-card__icon"><Icon aria-hidden="true" size={19} /></span>
            <h2>{t(`help.guides.${key}.title`)}</h2>
            <p>{t(`help.guides.${key}.description`)}</p>
            <Link className="text-link" to={to}>
              {t('help.open')} <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </GlassCard>
        ))}
      </section>

      <GlassCard className="help-faq">
        <div className="panel-heading">
          <div>
            <p className="panel-eyebrow">{t('help.support')}</p>
            <h2>{t('help.faqTitle')}</h2>
          </div>
          <CircleHelp aria-hidden="true" className="help-faq__symbol" size={20} />
        </div>
        <div className="faq-list">
          {(['search', 'meaning', 'progress', 'favorites', 'password', 'support'] as const).map((item) => (
            <details className="faq-item" key={item}>
              <summary>{t(`help.faq.${item}.question`)}</summary>
              <p>{t(`help.faq.${item}.answer`)}</p>
            </details>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
