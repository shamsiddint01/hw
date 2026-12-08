export interface AuthSession {
  accessToken: string
  permissions: string[]
}

let activeSession: AuthSession | null = null

export function getAccessToken(): string | null {
  return activeSession?.accessToken ?? null
}

export function setAuthSession(session: AuthSession): void {
  activeSession = {
    accessToken: session.accessToken,
    permissions: [...session.permissions],
  }
}

export function getAuthSession(): AuthSession | null {
  return activeSession
    ? {
        accessToken: activeSession.accessToken,
        permissions: [...activeSession.permissions],
      }
    : null
}

export function clearAuthSession(): void {
  activeSession = null
}
