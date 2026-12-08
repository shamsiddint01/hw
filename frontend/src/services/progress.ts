import { requestJson, requestVoid } from './http'

export type LearningStatus = 'new' | 'learning' | 'mastered'

export interface ProgressResponse {
  userId: number
  wordId: number
  status: LearningStatus
}

export interface SaveProgressRequest {
  wordId: number
  status?: LearningStatus
}

export interface UpdateProgressRequest {
  status: LearningStatus
}

export function listProgress(signal?: AbortSignal): Promise<ProgressResponse[]> {
  return requestJson('/v1/learning/progress', { signal })
}

export function getProgressByWordId(
  wordId: number,
  signal?: AbortSignal,
): Promise<ProgressResponse> {
  return requestJson(`/v1/learning/progress/${wordId}`, { signal })
}

export function saveProgress(
  payload: SaveProgressRequest,
): Promise<ProgressResponse> {
  return requestJson('/v1/learning/progress', {
    method: 'POST',
    body: payload,
  })
}

export function updateProgress(
  wordId: number,
  payload: UpdateProgressRequest,
): Promise<ProgressResponse> {
  return requestJson(`/v1/learning/progress/${wordId}`, {
    method: 'PATCH',
    body: payload,
  })
}

export function deleteProgress(wordId: number): Promise<void> {
  return requestVoid(`/v1/learning/progress/${wordId}`, {
    method: 'DELETE',
  })
}
