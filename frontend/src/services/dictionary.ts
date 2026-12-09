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

export interface MeaningResponse {
  id: number
  wordId: number
  shortValue: string | null
  value: string
  notes: string | null
  cefrLevel: string | null
  position: number
}

export interface TranslationResponse {
  id: number
  wordId: number
  meaningId: number
  value: string
  notes: string | null
  position: number
}

export interface ExampleResponse {
  id: number
  meaningId: number
  value: string
  usage: string
}

export interface PronunciationResponse {
  id: number
  wordId: number
  categoryId: number
  value: string
  audio: string | null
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

export function listMeanings(signal?: AbortSignal): Promise<MeaningResponse[]> {
  return requestJson('/v1/meanings', { signal })
}

export function listTranslations(
  signal?: AbortSignal,
): Promise<TranslationResponse[]> {
  return requestJson('/v1/translations', { signal })
}

export function listExamples(signal?: AbortSignal): Promise<ExampleResponse[]> {
  return requestJson('/v1/examples', { signal })
}

export function listPronunciations(
  signal?: AbortSignal,
): Promise<PronunciationResponse[]> {
  return requestJson('/v1/pronunciations', { signal })
}
