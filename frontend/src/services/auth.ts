import { z } from 'zod'
import { setAuthSession } from './auth-session'
import { requestJson } from './http'

export interface SignInRequest {
  login: string
  password: string
}

const signInResponseSchema = z.object({
  accessToken: z.string().min(1),
  permissions: z.array(z.string()),
})

export type SignInResponse = z.infer<typeof signInResponseSchema>

export async function signIn(payload: SignInRequest): Promise<SignInResponse> {
  const response = await requestJson<unknown>('/v1/users/sign-in', {
    method: 'POST',
    body: payload,
    auth: 'none',
  })
  const session = signInResponseSchema.parse(response)

  setAuthSession(session)
  return session
}
