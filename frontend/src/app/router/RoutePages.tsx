import { lazy } from 'react'

export const LoginPage = lazy(() =>
  import('../../features/auth/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
)

export const DictionaryPage = lazy(() =>
  import('../../features/dictionary/DictionaryPage').then((module) => ({
    default: module.DictionaryPage,
  })),
)

export const VocabularyPage = lazy(() =>
  import('../../features/vocabulary/VocabularyPage').then((module) => ({
    default: module.VocabularyPage,
  })),
)

export const ProgressPage = lazy(() =>
  import('../../features/progress/ProgressPage').then((module) => ({
    default: module.ProgressPage,
  })),
)

export const ProfilePage = lazy(() =>
  import('../../features/profile/ProfilePage').then((module) => ({
    default: module.ProfilePage,
  })),
)
