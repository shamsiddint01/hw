import { requestJson } from './http'

export interface DictionaryResponse {
  id: number
  title: string
  description: string | null
  sourceLanguageId: number
  targetLanguageId: number
  wordCount: number
  isActive: boolean
}

export interface WordResponse {
  id: number
  dictionaryId: number
  partOfSpeechId: number
  value: string
  normalizedValue: string
}

export function listDictionaries(
  signal?: AbortSignal,
): Promise<DictionaryResponse[]> {
  return requestJson('/v1/dictionaries', { signal })
}

export function getDictionaryById(
  id: number,
  signal?: AbortSignal,
): Promise<DictionaryResponse> {
  return requestJson(`/v1/dictionaries/${id}`, { signal })
}

export function listWords(signal?: AbortSignal): Promise<WordResponse[]> {
  return requestJson('/v1/words', { signal })
}

export function getWordById(
  id: number,
  signal?: AbortSignal,
): Promise<WordResponse> {
  return requestJson(`/v1/words/${id}`, { signal })
}
