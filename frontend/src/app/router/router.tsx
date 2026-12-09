import { Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '../../components/layout/AppLayout'
import { RouteLoading } from './RouteLoading'
import {
  DashboardPage,
  DictionaryPage,
  HelpPage,
  LoginPage,
  AdministrationPage,
  ActivityPage,
  ProfilePage,
  ProgressPage,
  ReviewPlannerPage,
  TrainerPage,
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
        path: 'dashboard',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <DashboardPage />
          </Suspense>
        ),
      },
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
        path: 'favorites',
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
        path: 'trainer',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <TrainerPage />
          </Suspense>
        ),
      },
      {
        path: 'reviews',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <ReviewPlannerPage />
          </Suspense>
        ),
      },
      {
        path: 'activity',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <ActivityPage />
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
      {
        path: 'admin',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <AdministrationPage />
          </Suspense>
        ),
      },
      {
        path: 'help',
        element: (
          <Suspense fallback={<RouteLoading />}>
            <HelpPage />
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
