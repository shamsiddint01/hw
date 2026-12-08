import { getAccessToken } from './auth-session'

export type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  auth?: 'optional' | 'none'
  body?: unknown
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export class NetworkError extends Error {
  constructor() {
    super('Could not connect to the API server.')
    this.name = 'NetworkError'
  }
}

export class ApiResponseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiResponseError'
  }
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8888/api'

function extractErrorMessage(payload: unknown): string | undefined {
  if (typeof payload !== 'object' || payload === null || !('message' in payload)) {
    return undefined
  }

  const { message } = payload
  if (typeof message === 'string') {
    return message
  }
  if (Array.isArray(message)) {
    const messages = message.filter(
      (item): item is string => typeof item === 'string',
    )
    return messages.length > 0 ? messages.join(' ') : undefined
  }
  return undefined
}

async function createApiError(response: Response): Promise<ApiError> {
  const responseText = await response.text()
  let message = response.statusText || 'The request could not be completed.'

  if (responseText) {
    try {
      message = extractErrorMessage(JSON.parse(responseText) as unknown) ?? message
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error
      }
    }
  }

  return new ApiError(response.status, message)
}

async function send(
  path: string,
  options: ApiRequestOptions = {},
): Promise<Response> {
  const { auth = 'optional', body, ...fetchOptions } = options
  const baseUrl = API_BASE_URL.replace(/\/+$/, '')
  const normalizedPath = path.replace(/^\/+/, '')
  const headers = new Headers(fetchOptions.headers)

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const accessToken = auth === 'optional' ? getAccessToken() : null
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  let response: Response
  try {
    response = await fetch(`${baseUrl}/${normalizedPath}`, {
      ...fetchOptions,
      body: body === undefined ? undefined : JSON.stringify(body),
      headers,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error
    }
    if (error instanceof TypeError) {
      throw new NetworkError()
    }
    throw error
  }

  if (!response.ok) {
    throw await createApiError(response)
  }

  return response
}

export async function requestJson<T>(
  path: string,
  options?: ApiRequestOptions,
): Promise<T> {
  const response = await send(path, options)
  const responseText = await response.text()

  if (!responseText.trim()) {
    throw new ApiResponseError('The API returned an empty response.')
  }

  try {
    return JSON.parse(responseText) as T
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new ApiResponseError('The API returned invalid JSON.')
    }
    throw error
  }
}

export async function requestVoid(
  path: string,
  options?: ApiRequestOptions,
): Promise<void> {
  const response = await send(path, options)
  await response.body?.cancel()
}
