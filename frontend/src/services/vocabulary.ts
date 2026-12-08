import { requestJson, requestVoid } from './http'

export interface WordListCategoryResponse {
  id: number
  userId: number
  dictionaryId: number
  parentId: number | null
  title: string
  description: string | null
  listCount: number
  wordCount: number
  position: number
}

export interface WordListResponse {
  id: number
  categoryId: number
  title: string
  description: string | null
  wordCount: number
  position: number
  category?: WordListCategoryResponse
}

export interface WordListItemResponse {
  wordListId: number
  wordId: number
  position: number
}

export interface CreateWordListCategoryRequest {
  dictionaryId: number
  parentId?: number | null
  title: string
  description?: string | null
  position?: number
}

export type UpdateWordListCategoryRequest =
  Partial<CreateWordListCategoryRequest>

export interface CreateWordListRequest {
  categoryId: number
  title: string
  description?: string | null
  position?: number
}

export type UpdateWordListRequest = Partial<CreateWordListRequest>

export interface AddWordListItemRequest {
  wordId: number
  position?: number
}

export interface UpdateWordListItemRequest {
  position: number
}

export function listWordListCategories(
  signal?: AbortSignal,
): Promise<WordListCategoryResponse[]> {
  return requestJson('/v1/word-list-categories', { signal })
}

export function getWordListCategoryById(
  id: number,
  signal?: AbortSignal,
): Promise<WordListCategoryResponse> {
  return requestJson(`/v1/word-list-categories/${id}`, { signal })
}

export function createWordListCategory(
  payload: CreateWordListCategoryRequest,
): Promise<WordListCategoryResponse> {
  return requestJson('/v1/word-list-categories', {
    method: 'POST',
    body: payload,
  })
}

export function updateWordListCategory(
  id: number,
  payload: UpdateWordListCategoryRequest,
): Promise<WordListCategoryResponse> {
  return requestJson(`/v1/word-list-categories/${id}`, {
    method: 'PATCH',
    body: payload,
  })
}

export function deleteWordListCategory(id: number): Promise<void> {
  return requestVoid(`/v1/word-list-categories/${id}`, { method: 'DELETE' })
}

export function listWordLists(
  categoryId?: number,
  signal?: AbortSignal,
): Promise<WordListResponse[]> {
  const query = categoryId === undefined ? '' : `?categoryId=${categoryId}`
  return requestJson(`/v1/word-lists${query}`, { signal })
}

export function getWordListById(
  id: number,
  signal?: AbortSignal,
): Promise<WordListResponse> {
  return requestJson(`/v1/word-lists/${id}`, { signal })
}

export function createWordList(
  payload: CreateWordListRequest,
): Promise<WordListResponse> {
  return requestJson('/v1/word-lists', { method: 'POST', body: payload })
}

export function updateWordList(
  id: number,
  payload: UpdateWordListRequest,
): Promise<WordListResponse> {
  return requestJson(`/v1/word-lists/${id}`, {
    method: 'PATCH',
    body: payload,
  })
}

export function deleteWordList(id: number): Promise<void> {
  return requestVoid(`/v1/word-lists/${id}`, { method: 'DELETE' })
}

export function listWordListItems(
  listId: number,
  signal?: AbortSignal,
): Promise<WordListItemResponse[]> {
  return requestJson(`/v1/word-lists/${listId}/items`, { signal })
}

export function getWordListItem(
  listId: number,
  wordId: number,
  signal?: AbortSignal,
): Promise<WordListItemResponse> {
  return requestJson(`/v1/word-lists/${listId}/items/${wordId}`, { signal })
}

export function addWordListItem(
  listId: number,
  payload: AddWordListItemRequest,
): Promise<WordListItemResponse> {
  return requestJson(`/v1/word-lists/${listId}/items`, {
    method: 'POST',
    body: payload,
  })
}

export function updateWordListItem(
  listId: number,
  wordId: number,
  payload: UpdateWordListItemRequest,
): Promise<WordListItemResponse> {
  return requestJson(`/v1/word-lists/${listId}/items/${wordId}`, {
    method: 'PATCH',
    body: payload,
  })
}

export function deleteWordListItem(
  listId: number,
  wordId: number,
): Promise<void> {
  return requestVoid(`/v1/word-lists/${listId}/items/${wordId}`, {
    method: 'DELETE',
  })
}
