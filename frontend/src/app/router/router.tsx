import { Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../../components/layout/AppLayout'
import { RouteLoading } from './RouteLoading'
import {
  DictionaryPage,
  LoginPage,
  ProfilePage,
  ProgressPage,
  VocabularyPage,
} from './RoutePages'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<RouteLoading />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: (
      <Suspense fallback={<RouteLoading />}>
        <AppLayout />
      </Suspense>
    ),
    children: [
      { index: true, element: <Navigate to="/dictionary" replace /> },
      {
        path: 'dictionary',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <DictionaryPage />
          </Suspense>
        ),
      },
      {
        path: 'vocabulary',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <VocabularyPage />
          </Suspense>
        ),
      },
      {
        path: 'progress',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <ProgressPage />
          </Suspense>
        ),
      },
      {
        path: 'profile',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <ProfilePage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dictionary" replace />,
  },
])
