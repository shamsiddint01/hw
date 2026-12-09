import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bookmark, FolderPlus, Layers3, ListPlus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { GlassCard } from '../../components/ui/GlassCard'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import { Loading } from '../../components/ui/Loading'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthSession } from '../../services/auth-session'
import { listDictionaries, listWords } from '../../services/dictionary'
import {
  createWordList,
  createWordListCategory,
  deleteWordList,
  deleteWordListItem,
  listWordListCategories,
  listWordListItems,
  listWordLists,
} from '../../services/vocabulary'

type CreateKind = 'category' | 'list'
type ListSort = 'position' | 'name' | 'wordCount'
type DeleteTarget =
  | { kind: 'list'; listId: number }
  | { kind: 'word'; listId: number; wordId: number }

export function VocabularyPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [dialog, setDialog] = useState<CreateKind | null>(null)
  const [title, setTitle] = useState('')
  const [dictionaryId, setDictionaryId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<ListSort>('position')
  const [selectedListId, setSelectedListId] = useState<number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const permissions = getAuthSession()?.permissions ?? []
  usePageTitle(t('vocabulary.title'))

  const categoriesQuery = useQuery({
    queryKey: ['word-list-categories'],
    queryFn: ({ signal }) => listWordListCategories(signal),
  })
  const listsQuery = useQuery({
    queryKey: ['word-lists'],
    queryFn: ({ signal }) => listWordLists(undefined, signal),
  })
  const dictionariesQuery = useQuery({
    queryKey: ['dictionaries'],
    queryFn: ({ signal }) => listDictionaries(signal),
    enabled: permissions.includes('dictionary:get-all'),
  })
  const itemsQuery = useQuery({
    queryKey: ['word-list-items', selectedListId],
    queryFn: async ({ signal }) => {
      if (selectedListId === null) return { items: [], words: [] }
      const [items, words] = await Promise.all([
        listWordListItems(selectedListId, signal),
        permissions.includes('word:get-all')
          ? listWords(signal)
          : Promise.resolve([]),
      ])
      return { items, words }
    },
    enabled:
      selectedListId !== null &&
      permissions.includes('word-list-item:get-all'),
  })
  const createCategory = useMutation({
    mutationFn: createWordListCategory,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['word-list-categories'] })
      setDialog(null)
      setTitle('')
    },
  })
  const createList = useMutation({
    mutationFn: createWordList,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['word-lists'] })
      await queryClient.invalidateQueries({ queryKey: ['word-list-categories'] })
      setDialog(null)
      setTitle('')
    },
  })
  const removeCollectionContent = useMutation({
    mutationFn: async (target: DeleteTarget) => {
      if (target.kind === 'list') return deleteWordList(target.listId)
      return deleteWordListItem(target.listId, target.wordId)
    },
    onSuccess: async (_, target) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['word-lists'] }),
        queryClient.invalidateQueries({ queryKey: ['word-list-categories'] }),
        queryClient.invalidateQueries({
          queryKey: ['word-list-items', target.listId],
        }),
      ])
      if (target.kind === 'list') setSelectedListId(null)
      setDeleteTarget(null)
    },
  })

  const categories = categoriesQuery.data ?? []
  const lists = listsQuery.data ?? []
  const selectedList = lists.find((list) => list.id === selectedListId)
  const visibleLists = useMemo(() => {
    const items = listsQuery.data ?? []
    const term = search.trim().toLocaleLowerCase()
    const filtered = !term ? items : items.filter((list) =>
      `${list.title} ${list.description ?? ''} ${list.category?.title ?? ''}`
        .toLocaleLowerCase()
        .includes(term),
    )
    return [...filtered].sort((left, right) => {
      if (sortBy === 'name') return left.title.localeCompare(right.title)
      if (sortBy === 'wordCount') return right.wordCount - left.wordCount
      return left.position - right.position
    })
  }, [listsQuery.data, search, sortBy])

  const isPending =
    categoriesQuery.isPending ||
    listsQuery.isPending ||
    (permissions.includes('dictionary:get-all') && dictionariesQuery.isPending)
  const firstError =
    categoriesQuery.error ?? listsQuery.error ?? dictionariesQuery.error

  function closeDialog() {
    setDialog(null)
    setTitle('')
  }

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = title.trim()
    if (!value) return
    if (dialog === 'category' && dictionaryId) {
      createCategory.mutate({ title: value, dictionaryId: Number(dictionaryId) })
    }
    if (dialog === 'list' && categoryId) {
      createList.mutate({ title: value, categoryId: Number(categoryId) })
    }
  }

  if (isPending) {
    return <Loading label={t('common.loading')} />
  }

  if (firstError) {
    return (
      <div className="page-stack">
        <PageHeading description={t('vocabulary.subtitle')} title={t('vocabulary.title')} />
        <GlassCard className="content-card">
          <ErrorState
            description={firstError.message}
            onRetry={() => {
              void Promise.all([
                categoriesQuery.refetch(),
                listsQuery.refetch(),
                dictionariesQuery.refetch(),
              ])
            }}
            title={t('common.loadError')}
          />
        </GlassCard>
      </div>
    )
  }

  const canCreateCategory =
    permissions.includes('word-list-category:create') &&
    permissions.includes('dictionary:get-all')
  const canCreateList =
    permissions.includes('word-list:create') && categories.length > 0
  const mutationError = createCategory.error ?? createList.error
  const mutationPending = createCategory.isPending || createList.isPending
  const canOpenItems = permissions.includes('word-list-item:get-all')
  const canDeleteList = permissions.includes('word-list:delete')
  const canRemoveWord = permissions.includes('word-list-item:delete')

  return (
    <div className="page-stack">
      <div className="page-heading-row">
        <PageHeading
          description={t('vocabulary.subtitle')}
          title={t('vocabulary.title')}
        />
        <div className="heading-actions">
          {canCreateCategory && (
            <Button onClick={() => setDialog('category')} variant="secondary">
              <FolderPlus aria-hidden="true" size={17} /> {t('vocabulary.newCategory')}
            </Button>
          )}
          {canCreateList && (
            <Button onClick={() => setDialog('list')}>
              <ListPlus aria-hidden="true" size={17} /> {t('vocabulary.newList')}
            </Button>
          )}
        </div>
      </div>

      <GlassCard className="library-toolbar">
        <Input
          label={t('vocabulary.searchLabel')}
          leadingIcon={<Search size={17} />}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('vocabulary.searchPlaceholder')}
          value={search}
        />
        <div className="library-summary">
          <Select
            className="library-sort"
            label={t('vocabulary.sortBy')}
            onChange={(event) => {
              if (
                event.target.value === 'position' ||
                event.target.value === 'name' ||
                event.target.value === 'wordCount'
              ) {
                setSortBy(event.target.value)
              }
            }}
            options={[
              { value: 'position', label: t('vocabulary.sort.position') },
              { value: 'name', label: t('vocabulary.sort.name') },
              { value: 'wordCount', label: t('vocabulary.sort.wordCount') },
            ]}
            value={sortBy}
          />
          <span><Layers3 aria-hidden="true" size={16} /> {categories.length} {t('vocabulary.categories')}</span>
          <span><Bookmark aria-hidden="true" size={16} /> {lists.length} {t('vocabulary.lists')}</span>
        </div>
      </GlassCard>

      {visibleLists.length === 0 ? (
        <GlassCard className="content-card">
          <EmptyState
            description={
              search ? t('vocabulary.noResults') : t('vocabulary.emptyDescription')
            }
            icon={<Bookmark size={25} />}
            title={search ? t('vocabulary.noResultsTitle') : t('vocabulary.emptyTitle')}
          />
        </GlassCard>
      ) : (
        <section aria-label={t('vocabulary.lists')} className="collection-grid">
          {visibleLists.map((list) => (
            <GlassCard className="collection-card" key={list.id}>
              <span className="collection-card__icon"><Bookmark aria-hidden="true" size={18} /></span>
              <div className="collection-card__body">
                <span className="collection-card__category">
                  {list.category?.title ?? t('vocabulary.uncategorized')}
                </span>
                <h2>{list.title}</h2>
                <p>{list.description || t('vocabulary.noDescription')}</p>
              </div>
              <div className="collection-card__footer">
                <span>{t('vocabulary.wordCount', { count: list.wordCount })}</span>
                <span>{t('vocabulary.listNumber', { id: list.id })}</span>
              </div>
              {canOpenItems && (
                <button
                  className="collection-card__open"
                  onClick={() => setSelectedListId(list.id)}
                  type="button"
                >
                  {t('vocabulary.openList')}
                </button>
              )}
            </GlassCard>
          ))}
        </section>
      )}

      <Modal
        onClose={closeDialog}
        open={dialog !== null}
        title={dialog === 'category' ? t('vocabulary.newCategory') : t('vocabulary.newList')}
      >
        <form className="modal-form" onSubmit={submitCreate}>
          <Input
            autoFocus
            label={t('vocabulary.name')}
            maxLength={128}
            onChange={(event) => setTitle(event.target.value)}
            required
            value={title}
          />
          {dialog === 'category' && (
            <Select
              label={t('vocabulary.dictionary')}
              onChange={(event) => setDictionaryId(event.target.value)}
              options={(dictionariesQuery.data ?? []).map((dictionary) => ({
                value: String(dictionary.id),
                label: dictionary.title,
              }))}
              placeholder={t('vocabulary.chooseDictionary')}
              required
              value={dictionaryId}
            />
          )}
          {dialog === 'list' && (
            <Select
              label={t('vocabulary.category')}
              onChange={(event) => setCategoryId(event.target.value)}
              options={categories.map((category) => ({
                value: String(category.id),
                label: category.title,
              }))}
              placeholder={t('vocabulary.chooseCategory')}
              required
              value={categoryId}
            />
          )}
          {mutationError && (
            <p className="inline-error" role="alert">{mutationError.message}</p>
          )}
          <div className="modal-form__actions">
            <Button onClick={closeDialog} type="button" variant="ghost">
              {t('common.cancel')}
            </Button>
            <Button loading={mutationPending} type="submit">
              {t('common.create')}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        onClose={() => setSelectedListId(null)}
        open={selectedListId !== null}
        title={selectedList?.title ?? t('vocabulary.listDetails')}
      >
        {itemsQuery.isPending && <Loading label={t('common.loading')} />}
        {itemsQuery.isError && (
          <ErrorState
            description={itemsQuery.error.message}
            onRetry={() => void itemsQuery.refetch()}
            title={t('common.loadError')}
          />
        )}
        {itemsQuery.isSuccess && (
          <div className="collection-detail">
            {itemsQuery.data.items.length === 0 ? (
              <EmptyState
                description={t('vocabulary.emptyList')}
                icon={<Bookmark size={23} />}
                title={t('vocabulary.noWordsInList')}
              />
            ) : (
              <div className="collection-word-list">
                {itemsQuery.data.items.map((item) => {
                  const word = itemsQuery.data.words.find(
                    (entry) => entry.id === item.wordId,
                  )
                  return (
                    <div className="collection-word-row" key={item.wordId}>
                      <span className="collection-word-row__position">
                        {item.position}
                      </span>
                      <span>{word?.value ?? t('vocabulary.wordById', { id: item.wordId })}</span>
                      {canRemoveWord && (
                        <button
                          aria-label={t('vocabulary.removeWord', {
                            word: word?.value ?? item.wordId,
                          })}
                          className="icon-button admin-delete"
                          onClick={() => setDeleteTarget({
                            kind: 'word',
                            listId: item.wordListId,
                            wordId: item.wordId,
                          })}
                          type="button"
                        >
                          <Trash2 aria-hidden="true" size={15} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            {canDeleteList && selectedListId !== null && (
              <div className="collection-detail__actions">
                <Button
                  onClick={() => setDeleteTarget({
                    kind: 'list',
                    listId: selectedListId,
                  })}
                  type="button"
                  variant="danger"
                >
                  <Trash2 aria-hidden="true" size={15} /> {t('vocabulary.deleteList')}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        cancelLabel={t('common.cancel')}
        confirmLabel={t('common.delete')}
        description={t(deleteTarget?.kind === 'word'
          ? 'vocabulary.confirmRemoveWord'
          : 'vocabulary.confirmDeleteList')}
        error={removeCollectionContent.error?.message}
        loading={removeCollectionContent.isPending}
        onCancel={() => {
          setDeleteTarget(null)
          removeCollectionContent.reset()
        }}
        onConfirm={() => {
          if (deleteTarget) removeCollectionContent.mutate(deleteTarget)
        }}
        open={deleteTarget !== null}
        title={t(deleteTarget?.kind === 'word'
          ? 'vocabulary.confirmRemoveTitle'
          : 'vocabulary.confirmDeleteTitle')}
      />
    </div>
  )
}
