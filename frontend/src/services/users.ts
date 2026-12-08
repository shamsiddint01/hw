import { requestJson, requestVoid } from './http'

export type UserGender = 'male' | 'female'

export interface UserResponse {
  id: number
  firstName: string
  lastName: string
  username: string
  profileImage: string | null
  gender: UserGender
  birthDate: string
  phoneNumber: string
}

export interface CreateUserRequest {
  firstName: string
  lastName: string
  username: string
  profileImage?: string | null
  gender: UserGender
  birthDate: string
  password: string
  phoneNumber: string
}

export type UpdateUserRequest = Partial<CreateUserRequest>

export function listUsers(signal?: AbortSignal): Promise<UserResponse[]> {
  return requestJson('/v1/users/get-all', { signal })
}

export function getUserById(
  id: number,
  signal?: AbortSignal,
): Promise<UserResponse> {
  return requestJson(`/v1/users/get-by-id/${id}`, { signal })
}

export function createUser(payload: CreateUserRequest): Promise<UserResponse> {
  return requestJson('/v1/users/create', { method: 'POST', body: payload })
}

export function updateUser(
  id: number,
  payload: UpdateUserRequest,
): Promise<UserResponse> {
  return requestJson(`/v1/users/update/${id}`, {
    method: 'PATCH',
    body: payload,
  })
}

export function deleteUser(id: number): Promise<void> {
  return requestVoid(`/v1/users/delete/${id}`, { method: 'DELETE' })
}
