import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Check, CircleHelp, RotateCcw, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageHeading } from '../../components/layout/PageHeading'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { GlassCard } from '../../components/ui/GlassCard'
import { Loading } from '../../components/ui/Loading'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthSession } from '../../services/auth-session'
import {
  listMeanings,
  listTranslations,
  listWords,
} from '../../services/dictionary'
import type {
  MeaningResponse,
  WordResponse,
} from '../../services/dictionary'

interface PracticeQuestion {
  word: WordResponse
  meaning: MeaningResponse
  answer: string
  choices: string[]
}

export function TrainerPage() {
  const { t } = useTranslation()
  const [session, setSession] = useState<PracticeQuestion[] | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [complete, setComplete] = useState(false)
  const permissions = getAuthSession()?.permissions ?? []
  const canPractice =
    permissions.includes('word:get-all') &&
    permissions.includes('meaning:get-all') &&
    permissions.includes('translation:get-all')
  usePageTitle(t('trainer.title'))

  const contentQuery = useQuery({
    queryKey: ['trainer-content'],
    queryFn: async ({ signal }) => {
      const [words, meanings, translations] = await Promise.all([
        listWords(signal),
        listMeanings(signal),
        listTranslations(signal),
      ])
      return { words, meanings, translations }
    },
    enabled: canPractice,
  })

  const eligibleQuestions = useMemo(() => {
    if (!contentQuery.data) return []
    const wordMap = new Map(
      contentQuery.data.words.map((word) => [word.id, word]),
    )
    const meaningMap = new Map(
      contentQuery.data.meanings.map((meaning) => [meaning.id, meaning]),
    )
    const answers = [...new Set(
      contentQuery.data.translations.map((translation) =>
        translation.value.trim(),
      ),
    )]
    return contentQuery.data.translations.flatMap((translation) => {
      const word = wordMap.get(translation.wordId)
      const meaning = meaningMap.get(translation.meaningId)
      const answer = translation.value.trim()
      if (
        !word ||
        !meaning ||
        meaning.wordId !== word.id ||
        !answer ||
        answers.length < 2
      ) {
        return []
      }
      return [{ word, meaning, answer }]
    })
  }, [contentQuery.data])

  const currentQuestion = session?.[questionIndex]

  function startSession() {
    const questions = shuffle(
      eligibleQuestions.map(({ answer, meaning, word }) => {
        const distractors = shuffle(
          [...new Set(eligibleQuestions.map((item) => item.answer))]
            .filter((value) => value !== answer),
        ).slice(0, 3)
        return {
          answer,
          meaning,
          word,
          choices: shuffle([answer, ...distractors]),
        }
      }),
    )
    if (questions.length === 0) return
    setSession(questions)
    setQuestionIndex(0)
    setSelectedAnswer(null)
    setScore(0)
    setComplete(false)
  }

  function continueSession() {
    if (!currentQuestion || selectedAnswer === null) return
    const nextScore =
      score + (selectedAnswer === currentQuestion.answer ? 1 : 0)
    setScore(nextScore)
    if (questionIndex + 1 >= (session?.length ?? 0)) {
      setComplete(true)
      return
    }
    setQuestionIndex((index) => index + 1)
    setSelectedAnswer(null)
  }

  if (!canPractice) {
    return (
      <div className="page-stack">
        <PageHeading description={t('trainer.subtitle')} title={t('trainer.title')} />
        <GlassCard className="content-card">
          <EmptyState
            description={t('trainer.permissionNote')}
            icon={<CircleHelp size={25} />}
            title={t('trainer.unavailable')}
          />
        </GlassCard>
      </div>
    )
  }

  if (contentQuery.isPending) return <Loading label={t('common.loading')} />

  if (contentQuery.isError) {
    return (
      <div className="page-stack">
        <PageHeading description={t('trainer.subtitle')} title={t('trainer.title')} />
        <GlassCard className="content-card">
          <ErrorState
            description={contentQuery.error.message}
            onRetry={() => void contentQuery.refetch()}
            title={t('common.loadError')}
          />
        </GlassCard>
      </div>
    )
  }

  if (complete && session) {
    return (
      <div className="page-stack">
        <PageHeading description={t('trainer.subtitle')} title={t('trainer.title')} />
        <GlassCard className="trainer-card trainer-complete">
          <span className="trainer-complete__icon"><Check aria-hidden="true" size={24} /></span>
          <p className="panel-eyebrow">{t('trainer.sessionComplete')}</p>
          <h2>{t('trainer.score', { score, total: session.length })}</h2>
          <p>{t('trainer.sessionOnly')}</p>
          <div className="trainer-actions">
            <Button onClick={startSession}>
              <RotateCcw aria-hidden="true" size={16} /> {t('trainer.practiceAgain')}
            </Button>
            <Link className="button button--secondary" to="/progress">
              {t('trainer.viewProgress')} <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
        </GlassCard>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="page-stack">
        <PageHeading description={t('trainer.subtitle')} title={t('trainer.title')} />
        <GlassCard className="trainer-intro">
          <div className="trainer-intro__visual">
            <span className="trainer-intro__orb"><CircleHelp aria-hidden="true" size={29} /></span>
            <span className="trainer-intro__orbit trainer-intro__orbit--one" />
            <span className="trainer-intro__orbit trainer-intro__orbit--two" />
          </div>
          <div className="trainer-intro__content">
            <p className="panel-eyebrow">{t('trainer.ready')}</p>
            <h2>{t('trainer.startTitle')}</h2>
            <p>{t('trainer.startDescription', { count: eligibleQuestions.length })}</p>
            <Button disabled={eligibleQuestions.length === 0} onClick={startSession}>
              {t('trainer.start')} <ArrowRight aria-hidden="true" size={16} />
            </Button>
            {eligibleQuestions.length === 0 && (
              <p className="trainer-note">{t('trainer.noQuestions')}</p>
            )}
          </div>
          <p className="trainer-data-note">{t('trainer.sessionOnly')}</p>
        </GlassCard>
      </div>
    )
  }

  if (!currentQuestion) return null
  const isCorrect = selectedAnswer === currentQuestion.answer

  return (
    <div className="page-stack">
      <PageHeading description={t('trainer.subtitle')} title={t('trainer.title')} />
      <GlassCard className="trainer-card">
        <div className="trainer-progress">
          <span>{t('trainer.questionCount', {
            current: questionIndex + 1,
            total: session.length,
          })}</span>
          <span>{Math.round(((questionIndex + 1) / session.length) * 100)}%</span>
        </div>
        <div aria-hidden="true" className="linear-progress">
          <span style={{ width: `${((questionIndex + 1) / session.length) * 100}%` }} />
        </div>
        <div className="trainer-question">
          <p className="panel-eyebrow">{t('trainer.translateWord')}</p>
          <h2>{currentQuestion.word.value}</h2>
          <p className="trainer-question__meaning">{currentQuestion.meaning.value}</p>
        </div>
        <div aria-label={t('trainer.answerOptions')} className="answer-grid">
          {currentQuestion.choices.map((choice, index) => {
            const chosen = selectedAnswer === choice
            const correct = selectedAnswer !== null && choice === currentQuestion.answer
            const incorrect = selectedAnswer !== null && chosen && !isCorrect
            return (
              <button
                aria-pressed={chosen}
                className={`answer-option${chosen ? ' answer-option--selected' : ''}${correct ? ' answer-option--correct' : ''}${incorrect ? ' answer-option--incorrect' : ''}`}
                disabled={selectedAnswer !== null}
                key={`${choice}-${index}`}
                onClick={() => setSelectedAnswer(choice)}
                type="button"
              >
                <span className="answer-option__letter">{String.fromCharCode(65 + index)}</span>
                <span>{choice}</span>
                {correct && <Check aria-hidden="true" size={16} />}
                {incorrect && <X aria-hidden="true" size={16} />}
              </button>
            )
          })}
        </div>
        {selectedAnswer !== null && (
          <div aria-live="polite" className={`trainer-feedback${isCorrect ? ' trainer-feedback--correct' : ' trainer-feedback--incorrect'}`}>
            {isCorrect ? t('trainer.correct') : t('trainer.incorrect', { answer: currentQuestion.answer })}
          </div>
        )}
        <div className="trainer-card__footer">
          <span>{t('trainer.sessionOnly')}</span>
          <Button disabled={selectedAnswer === null} onClick={continueSession}>
            {questionIndex + 1 === session.length ? t('trainer.finish') : t('trainer.continue')}
            <ArrowRight aria-hidden="true" size={16} />
          </Button>
        </div>
      </GlassCard>
    </div>
  )
}

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ]
  }
  return shuffled
}
