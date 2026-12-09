import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Check, ChevronRight, Search, Volume2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { GlassCard } from '../../components/ui/GlassCard'
import { Input } from '../../components/ui/Input'
import { Loading } from '../../components/ui/Loading'
import { Select } from '../../components/ui/Select'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthSession } from '../../services/auth-session'
import {
  listExamples,
  listMeanings,
  listPronunciations,
  listTranslations,
  listWords,
} from '../../services/dictionary'
import type { WordResponse } from '../../services/dictionary'
import {
  listProgress,
  saveProgress,
  updateProgress,
} from '../../services/progress'
import type { LearningStatus } from '../../services/progress'
import { addWordListItem, listWordLists } from '../../services/vocabulary'

export function DictionaryPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedListId, setSelectedListId] = useState('')
  const queryClient = useQueryClient()
  const search = searchParams.get('search') ?? ''
  const session = getAuthSession()
  const permissions = session?.permissions ?? []
  usePageTitle(t('dictionary.title'))

  const wordsQuery = useQuery({
    queryKey: ['dictionary-words'],
    queryFn: ({ signal }) => listWords(signal),
  })

  const progressQuery = useQuery({
    queryKey: ['learning-progress'],
    queryFn: ({ signal }) => listProgress(signal),
    enabled: permissions.includes('learning-progress:get-all'),
  })
  const listsQuery = useQuery({
    queryKey: ['word-lists'],
    queryFn: ({ signal }) => listWordLists(undefined, signal),
    enabled:
      permissions.includes('word-list:get-all') &&
      permissions.includes('word-list-item:create'),
  })

  const saveProgressMutation = useMutation({
    mutationFn: async ({
      status,
      word,
    }: {
      status: 'new' | 'learning' | 'mastered'
      word: WordResponse
    }) => {
      const current = progressQuery.data?.find((item) => item.wordId === word.id)
      return current
        ? updateProgress(word.id, { status })
        : saveProgress({ wordId: word.id, status })
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['learning-progress'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] }),
      ])
    },
  })
  const addToListMutation = useMutation({
    mutationFn: ({ listId, wordId }: { listId: number; wordId: number }) =>
      addWordListItem(listId, { wordId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['word-lists'] })
    },
  })

  const detailsPermissions = [
    'meaning:get-all',
    'translation:get-all',
    'example:get-all',
    'pronunciation:get-all',
  ]
  const canLoadDetails = detailsPermissions.some((permission) =>
    permissions.includes(permission),
  )

  const detailsQuery = useQuery({
    queryKey: ['dictionary-details', canLoadDetails],
    queryFn: async ({ signal }) => {
      const [meanings, translations, examples, pronunciations] =
        await Promise.all([
          permissions.includes('meaning:get-all') ? listMeanings(signal) : [],
          permissions.includes('translation:get-all')
            ? listTranslations(signal)
            : [],
          permissions.includes('example:get-all') ? listExamples(signal) : [],
          permissions.includes('pronunciation:get-all')
            ? listPronunciations(signal)
            : [],
        ])
      return { meanings, translations, examples, pronunciations }
    },
    enabled: Boolean(search) && canLoadDetails && wordsQuery.isSuccess,
  })

  const results = useMemo(() => {
    const allWords = wordsQuery.data ?? []
    const normalizedSearch = search.trim().toLocaleLowerCase()
    if (!normalizedSearch) return allWords
    return allWords.filter((word) =>
      `${word.value} ${word.normalizedValue}`
        .toLocaleLowerCase()
        .includes(normalizedSearch),
    )
  }, [search, wordsQuery.data])

  const selectedWord =
    search && results.length > 0
      ? results.find(
          (word) =>
            word.value.toLocaleLowerCase() === search.toLocaleLowerCase(),
        ) ?? results[0]
      : undefined
  const currentProgress = selectedWord
    ? progressQuery.data?.find((item) => item.wordId === selectedWord.id)
    : undefined
  const selectedMeanings =
    detailsQuery.data?.meanings.filter(
      (meaning) => meaning.wordId === selectedWord?.id,
    ) ?? []
  const meaningIds = new Set(selectedMeanings.map((meaning) => meaning.id))
  const translations =
    detailsQuery.data?.translations.filter(
      (translation) =>
        translation.wordId === selectedWord?.id &&
        meaningIds.has(translation.meaningId),
    ) ?? []
  const examples =
    detailsQuery.data?.examples.filter((example) =>
      meaningIds.has(example.meaningId),
    ) ?? []
  const pronunciations =
    detailsQuery.data?.pronunciations.filter(
      (pronunciation) => pronunciation.wordId === selectedWord?.id,
    ) ?? []
  const canUpdateProgress =
    permissions.includes('learning-progress:get-all') &&
    (permissions.includes('learning-progress:create') ||
      permissions.includes('learning-progress:update'))
  const canAddToList =
    permissions.includes('word-list:get-all') &&
    permissions.includes('word-list-item:create')

  function updateSearch(value: string) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('search', value)
    else next.delete('search')
    setSearchParams(next, { replace: true })
  }

  function setSelectedWord(word: WordResponse) {
    saveProgressMutation.reset()
    addToListMutation.reset()
    updateSearch(word.value)
  }

  if (wordsQuery.isPending) {
    return <Loading label={t('common.loading')} />
  }

  if (wordsQuery.isError) {
    return (
      <div className="page-stack">
        <PageHeading description={t('dictionary.subtitle')} title={t('dictionary.title')} />
        <GlassCard className="content-card">
          <ErrorState
            description={wordsQuery.error.message}
            onRetry={() => void wordsQuery.refetch()}
            title={t('common.loadError')}
          />
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <PageHeading
        description={t('dictionary.subtitle')}
        title={t('dictionary.title')}
      />
      <section className="dictionary-layout">
        <GlassCard className="dictionary-results">
          <Input
            aria-label={t('dictionary.searchLabel')}
            label={t('dictionary.searchLabel')}
            leadingIcon={<Search size={18} />}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder={t('dictionary.searchPlaceholder')}
            type="search"
            value={search}
          />
          <div className="results-caption">
            <span>{t('dictionary.results')}</span>
            <span className="count-badge">{results.length}</span>
          </div>
          {results.length === 0 ? (
            <EmptyState
              description={
                wordsQuery.data.length === 0
                  ? t('dictionary.noWords')
                  : t('dictionary.noResults')
              }
              icon={<BookOpen size={24} />}
              title={t('dictionary.emptyTitle')}
            />
          ) : (
            <div className="word-list">
              {results.map((word) => {
                const isSelected = selectedWord?.id === word.id
                const status = progressQuery.data?.find(
                  (item) => item.wordId === word.id,
                )?.status
                return (
                  <button
                    aria-current={isSelected ? 'true' : undefined}
                    className={`word-row${isSelected ? ' word-row--active' : ''}`}
                    key={word.id}
                    onClick={() => setSelectedWord(word)}
                    type="button"
                  >
                    <span className="word-row__icon"><BookOpen size={17} /></span>
                    <span className="word-row__main">
                      <strong>{word.value}</strong>
                      <small>{word.normalizedValue}</small>
                    </span>
                    {status && <span className={`status-dot status-dot--${status}`} />}
                    <ChevronRight aria-hidden="true" size={16} />
                  </button>
                )
              })}
            </div>
          )}
        </GlassCard>

        <GlassCard className="word-detail">
          {selectedWord ? (
            <>
              <div className="word-detail__top">
                <span className="detail-eyebrow">{t('dictionary.wordDetails')}</span>
                <span className="word-id">#{selectedWord.id}</span>
              </div>
              <h2>{selectedWord.value}</h2>
              <p className="word-detail__normalized">{selectedWord.normalizedValue}</p>
              <div className="word-meta">
                <span>{t('dictionary.dictionaryId', { id: selectedWord.dictionaryId })}</span>
                <span>{t('dictionary.partOfSpeechId', { id: selectedWord.partOfSpeechId })}</span>
              </div>

              {canLoadDetails && detailsQuery.isPending && (
                <Loading label={t('common.loading')} />
              )}
              {!canLoadDetails && (
                <p className="detail-unavailable">
                  {t('dictionary.detailsUnavailable')}
                </p>
              )}
              {detailsQuery.isError && (
                <ErrorState
                  description={detailsQuery.error.message}
                  onRetry={() => void detailsQuery.refetch()}
                  title={t('common.loadError')}
                />
              )}
              {selectedMeanings.length > 0 && (
                <div className="detail-section">
                  <h3>{t('dictionary.meanings')}</h3>
                  {selectedMeanings.map((meaning) => (
                    <article className="meaning-item" key={meaning.id}>
                      {meaning.shortValue && <strong>{meaning.shortValue}</strong>}
                      <p>{meaning.value}</p>
                      {meaning.cefrLevel && (
                        <span className="level-badge">{meaning.cefrLevel.toUpperCase()}</span>
                      )}
                      {translations
                        .filter((item) => item.meaningId === meaning.id)
                        .map((item) => (
                          <span className="translation-chip" key={item.id}>
                            {item.value}
                          </span>
                        ))}
                      {examples
                        .filter((item) => item.meaningId === meaning.id)
                        .map((item) => (
                          <blockquote key={item.id}>
                            “{item.value}” <small>{item.usage}</small>
                          </blockquote>
                        ))}
                    </article>
                  ))}
                </div>
              )}

              {pronunciations.length > 0 && (
                <div className="detail-section">
                  <h3><Volume2 aria-hidden="true" size={15} /> {t('dictionary.pronunciation')}</h3>
                  <div className="pronunciation-list">
                    {pronunciations.map((item) => (
                      <span key={item.id}>{item.value}</span>
                    ))}
                  </div>
                </div>
              )}

              {canUpdateProgress && (
                <div className="detail-progress">
                  <span>{t('dictionary.learningStatus')}</span>
                  <select
                    aria-label={t('dictionary.learningStatus')}
                    disabled={saveProgressMutation.isPending || progressQuery.isPending}
                    onChange={(event) => {
                      if (isLearningStatus(event.target.value)) {
                        saveProgressMutation.mutate({
                          status: event.target.value,
                          word: selectedWord,
                        })
                      }
                    }}
                    value={currentProgress?.status ?? ''}
                  >
                    <option disabled value="">{t('dictionary.setStatus')}</option>
                    <option value="new">{t('dashboard.status.new')}</option>
                    <option value="learning">{t('dashboard.status.learning')}</option>
                    <option value="mastered">{t('dashboard.status.mastered')}</option>
                  </select>
                </div>
              )}
              {saveProgressMutation.isError && (
                <p className="inline-error" role="alert">
                  {saveProgressMutation.error.message}
                </p>
              )}
              {saveProgressMutation.isSuccess && (
                <p className="inline-success"><Check size={15} /> {t('dictionary.progressSaved')}</p>
              )}
              {canAddToList && (
                <div className="detail-progress">
                  <Select
                    label={t('dictionary.addToList')}
                    onChange={(event) => setSelectedListId(event.target.value)}
                    options={(listsQuery.data ?? []).map((list) => ({
                      value: String(list.id),
                      label: list.title,
                    }))}
                    placeholder={t('dictionary.chooseList')}
                    value={selectedListId}
                  />
                  <Button
                    disabled={!selectedListId || addToListMutation.isPending}
                    loading={addToListMutation.isPending}
                    onClick={() => {
                      if (selectedListId) {
                        addToListMutation.mutate({
                          listId: Number(selectedListId),
                          wordId: selectedWord.id,
                        })
                      }
                    }}
                    type="button"
                    variant="secondary"
                  >
                    {t('dictionary.saveToList')}
                  </Button>
                </div>
              )}
              {addToListMutation.isError && (
                <p className="inline-error" role="alert">
                  {addToListMutation.error.message}
                </p>
              )}
              {addToListMutation.isSuccess && (
                <p className="inline-success"><Check size={15} /> {t('dictionary.listSaved')}</p>
              )}
            </>
          ) : (
            <EmptyState
              description={t('dictionary.selectWord')}
              icon={<Search size={24} />}
              title={t('dictionary.detailEmpty')}
            />
          )}
        </GlassCard>
      </section>
    </div>
  )
}

function isLearningStatus(value: string): value is LearningStatus {
  return value === 'new' || value === 'learning' || value === 'mastered'
}
