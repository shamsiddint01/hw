import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity,
  Brain,
  BookOpen,
  Bookmark,
  CalendarDays,
  ChevronDown,
  Heart,
  History,
  LifeBuoy,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import pearlMark from '../../assets/pearl.svg'
import { isSupportedLocale } from '../../types'
import { getAuthSession } from '../../services/auth-session'
import { Select } from '../ui/Select'

type NavigationKey =
  | 'dashboard'
  | 'dictionary'
  | 'vocabulary'
  | 'progress'
  | 'profile'
  | 'admin'
  | 'help'
  | 'trainer'
  | 'reviews'
  | 'activity'
  | 'favorites'

interface NavigationItem {
  to: string
  label: NavigationKey
  icon: LucideIcon
}

const navigationItems: NavigationItem[] = [
  { to: '/dashboard', label: 'dashboard', icon: LayoutDashboard },
  { to: '/dictionary', label: 'dictionary', icon: BookOpen },
  { to: '/progress', label: 'progress', icon: Activity },
  { to: '/trainer', label: 'trainer', icon: Brain },
  { to: '/reviews', label: 'reviews', icon: CalendarDays },
  { to: '/vocabulary', label: 'vocabulary', icon: Bookmark },
  { to: '/activity', label: 'activity', icon: History },
  { to: '/favorites', label: 'favorites', icon: Heart },
  { to: '/profile', label: 'profile', icon: UserRound },
  { to: '/help', label: 'help', icon: LifeBuoy },
]

const administrationItem: NavigationItem = {
  to: '/admin',
  label: 'admin',
  icon: ShieldCheck,
}

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const { i18n, t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const searchValue =
    location.pathname === '/dictionary'
      ? new URLSearchParams(location.search).get('search') ?? ''
      : ''
  const activeLocale = i18n.resolvedLanguage ?? i18n.language
  const currentLocale = isSupportedLocale(activeLocale) ? activeLocale : 'uz'
  const permissions = getAuthSession()?.permissions ?? []
  const visibleNavigation = permissions.includes('user:get-all')
    ? [
        ...navigationItems.slice(0, -2),
        administrationItem,
        ...navigationItems.slice(-2),
      ]
    : navigationItems

  useEffect(() => {
    document.documentElement.lang = currentLocale
  }, [currentLocale])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = searchValue.trim()
    navigate(query ? `/dictionary?search=${encodeURIComponent(query)}` : '/dictionary')
  }

  function changeLanguage(value: string) {
    if (isSupportedLocale(value)) {
      void i18n.changeLanguage(value)
    }
  }

  function closeMenus() {
    setMobileMenuOpen(false)
    setProfileMenuOpen(false)
  }

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          aria-label={t('layout.closeMenu')}
          className="mobile-scrim"
          onClick={() => setMobileMenuOpen(false)}
          type="button"
        />
      )}

      <aside
        aria-label={t('layout.workspace')}
        className={`sidebar${mobileMenuOpen ? ' sidebar--open' : ''}`}
        id="primary-navigation"
      >
        <Link
          aria-label={t('brand')}
          className="brand-lockup"
          onClick={closeMenus}
          to="/dictionary"
        >
          <img alt="" className="brand-lockup__mark" height="40" src={pearlMark} width="40" />
          <span className="brand-lockup__text">
            <strong>{t('brand')}</strong>
            <span>{t('brandTagline')}</span>
          </span>
        </Link>

        <p className="sidebar__section-label">{t('layout.workspace')}</p>
        <nav className="sidebar__nav">
          {visibleNavigation.map(({ icon: Icon, label, to }) => (
            <NavLink
              className={({ isActive }) =>
                `nav-link${isActive ? ' nav-link--active' : ''}`
              }
              key={to}
              onClick={closeMenus}
              to={to}
            >
              <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
              <span>{t(`nav.${label}`)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__bottom">
          <div aria-hidden="true" className="sidebar__glow" />
          <p>{t('brandTagline')}</p>
          <span className="preview-pill">{t('layout.preview')}</span>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar__leading">
            <button
              aria-controls="primary-navigation"
              aria-expanded={mobileMenuOpen}
              aria-label={
                mobileMenuOpen ? t('layout.closeMenu') : t('layout.openMenu')
              }
              className="icon-button mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
              type="button"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" size={20} />
              ) : (
                <Menu aria-hidden="true" size={20} />
              )}
            </button>
            <span className="topbar__context">{t('brandTagline')}</span>
          </div>

          <div className="topbar__actions">
            <form className="topbar-search" onSubmit={submitSearch} role="search">
              <Search aria-hidden="true" size={17} />
              <input
                aria-label={t('layout.search')}
                onChange={(event) => {
                  const query = event.target.value.trim()
                  navigate(query ? `/dictionary?search=${encodeURIComponent(query)}` : '/dictionary', {
                    replace: true,
                  })
                }}
                placeholder={t('layout.searchPlaceholder')}
                type="search"
                value={searchValue}
              />
            </form>
            <div className="topbar__language">
              <Select
                aria-label={t('layout.language')}
                className="language-select"
                label={t('layout.language')}
                onChange={(event) => changeLanguage(event.target.value)}
                options={[
                  { value: 'uz', label: t('common.languageUz') },
                  { value: 'en', label: t('common.languageEn') },
                  { value: 'ru', label: t('common.languageRu') },
                ]}
                value={currentLocale}
              />
            </div>

            <div className="profile-menu">
              <button
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label={t('layout.openProfileMenu')}
                className="profile-menu__trigger"
                onClick={() => setProfileMenuOpen((isOpen) => !isOpen)}
                type="button"
              >
                <span aria-hidden="true" className="profile-menu__avatar">
                  <UserRound size={18} />
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={profileMenuOpen ? 'chevron--open' : ''}
                  size={15}
                />
              </button>
              {profileMenuOpen && (
                <div className="profile-menu__popover" role="menu">
                  <NavLink
                    className="profile-menu__item"
                    onClick={() => setProfileMenuOpen(false)}
                    role="menuitem"
                    to="/profile"
                  >
                    <UserRound aria-hidden="true" size={16} />
                    <span>{t('layout.profileSettings')}</span>
                  </NavLink>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="main-content" key={location.pathname} id="main-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>{t('brand')}</span>
          <span>{t('brandTagline')}</span>
        </footer>
      </div>
    </div>
  )
}
