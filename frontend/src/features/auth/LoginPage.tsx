import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowRight, Eye, EyeOff, KeyRound, Sparkles, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { GlassCard } from '../../components/ui/GlassCard'
import { Input } from '../../components/ui/Input'
import { usePageTitle } from '../../hooks/usePageTitle'
import pearlMark from '../../assets/pearl.svg'
import { signIn } from '../../services/auth'
import { ApiError, NetworkError } from '../../services/http'

interface LoginFormValues {
  username: string
  password: string
}

export function LoginPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const { t } = useTranslation()
  const navigate = useNavigate()
  const signInMutation = useMutation({ mutationFn: signIn })
  usePageTitle(t('login.title'))

  const schema = useMemo(
    () =>
      z.object({
        username: z
          .string()
          .trim()
          .min(1, t('login.usernameRequired'))
          .max(128),
        password: z.string().min(1, t('login.passwordRequired')).max(128),
      }),
    [t],
  )

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  })

  async function onSubmit(values: LoginFormValues) {
    setLoginError(null)
    try {
      await signInMutation.mutateAsync({
        login: values.username.trim(),
        password: values.password,
      })
      navigate('/dictionary', { replace: true })
    } catch (error) {
      if (error instanceof NetworkError) {
        setLoginError(t('login.networkError'))
      } else if (error instanceof ApiError && error.status === 401) {
        setLoginError(t('login.invalidCredentials'))
      } else if (error instanceof ApiError && error.status === 400) {
        setLoginError(t('login.invalidRequest'))
      } else if (error instanceof ApiError && error.status === 403) {
        setLoginError(t('login.forbidden'))
      } else if (error instanceof ApiError && error.status >= 500) {
        setLoginError(t('login.serverError'))
      } else {
        setLoginError(t('login.genericError'))
      }
    }
  }

  return (
    <main className="login-page">
      <div aria-hidden="true" className="login-page__ambient login-page__ambient--one" />
      <div aria-hidden="true" className="login-page__ambient login-page__ambient--two" />

      <section className="login-intro">
        <Link aria-label={t('brand')} className="brand-lockup login-brand" to="/login">
          <img alt="" className="brand-lockup__mark" height="42" src={pearlMark} width="42" />
          <span className="brand-lockup__text">
            <strong>{t('brand')}</strong>
            <span>{t('brandTagline')}</span>
          </span>
        </Link>

        <div className="login-intro__message">
          <div aria-hidden="true" className="login-intro__symbol">
            <Sparkles size={25} strokeWidth={1.6} />
          </div>
          <p className="login-intro__eyebrow">{t('login.eyebrow')}</p>
          <h1>{t('login.trustNote')}</h1>
          <p className="login-intro__footer">{t('login.footer')}</p>
        </div>

        <div aria-hidden="true" className="login-orbit login-orbit--outer">
          <span className="login-orbit__pearl" />
        </div>
        <div aria-hidden="true" className="login-orbit login-orbit--inner" />
      </section>

      <div className="login-form-wrap">
        <GlassCard className="login-card">
          <div className="login-card__heading">
            <img alt="" className="login-card__mark" height="40" src={pearlMark} width="40" />
            <p className="eyebrow">{t('login.eyebrow')}</p>
            <h2>{t('login.title')}</h2>
            <p className="login-card__subtitle">{t('login.subtitle')}</p>
          </div>

          <form
            className="login-form"
            noValidate
            onSubmit={handleSubmit(onSubmit)}
          >
            <Input
              autoComplete="username"
              error={errors.username?.message}
              label={t('login.username')}
              leadingIcon={<UserRound size={18} />}
              placeholder={t('login.usernamePlaceholder')}
              {...register('username')}
            />
            <Input
              autoComplete="current-password"
              error={errors.password?.message}
              label={t('login.password')}
              leadingIcon={<KeyRound size={18} />}
              placeholder={t('login.passwordPlaceholder')}
              type={passwordVisible ? 'text' : 'password'}
              trailingAction={
                <button
                  aria-label={
                    passwordVisible
                      ? t('login.hidePassword')
                      : t('login.showPassword')
                  }
                  className="password-toggle"
                  onClick={() => setPasswordVisible((visible) => !visible)}
                  type="button"
                >
                  {passwordVisible ? (
                    <EyeOff aria-hidden="true" size={18} />
                  ) : (
                    <Eye aria-hidden="true" size={18} />
                  )}
                </button>
              }
              {...register('password')}
            />

            {loginError && (
              <p className="login-notice login-notice--error" role="alert">
                {loginError}
              </p>
            )}

            <Button
              className="login-submit transition-colors duration-200"
              loading={isSubmitting || signInMutation.isPending}
              type="submit"
            >
              <span>{isSubmitting ? t('login.submitting') : t('login.submit')}</span>
              <ArrowRight aria-hidden="true" size={18} />
            </Button>
          </form>

          <div className="login-card__footnote">
            <span aria-hidden="true" className="login-card__footnote-mark">
              <Sparkles size={14} />
            </span>
            <span>{t('layout.preview')}</span>
          </div>
        </GlassCard>
      </div>
    </main>
  )
}
