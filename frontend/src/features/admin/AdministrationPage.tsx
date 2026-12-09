import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { PageHeading } from '../../components/layout/PageHeading'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { GlassCard } from '../../components/ui/GlassCard'
import { Input } from '../../components/ui/Input'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import { Loading } from '../../components/ui/Loading'
import { StatCard } from '../../components/ui/StatCard'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthSession } from '../../services/auth-session'
import {
  createUser,
  deleteUser,
  getUserPermissions,
  getUserRoles,
  listUsers,
} from '../../services/users'
import type { CreateUserRequest } from '../../services/users'

const initialForm: CreateUserRequest = {
  firstName: '',
  lastName: '',
  username: '',
  gender: 'male',
  birthDate: '',
  password: '',
  phoneNumber: '',
}

export function AdministrationPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const permissions = getAuthSession()?.permissions ?? []
  const canList = permissions.includes('user:get-all')
  const canCreate = permissions.includes('user:create')
  const canDelete = permissions.includes('user:delete')
  const canReadUserAccess = permissions.includes('user:get-by-id')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<number | null>(null)
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [form, setForm] = useState<CreateUserRequest>(initialForm)
  const [search, setSearch] = useState('')
  usePageTitle(t('admin.title'))

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: ({ signal }) => listUsers(signal),
    enabled: canList,
  })
  const userAccessQuery = useQuery({
    queryKey: ['admin-user-access', selectedUserId],
    queryFn: async ({ signal }) => {
      if (selectedUserId === null) return { roles: [], permissions: [] }
      const [roles, userPermissions] = await Promise.all([
        getUserRoles(selectedUserId, signal),
        getUserPermissions(selectedUserId, signal),
      ])
      return { roles, permissions: userPermissions }
    },
    enabled: canReadUserAccess && selectedUserId !== null,
  })
  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      setDialogOpen(false)
      setForm(initialForm)
    },
  })
  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      setPendingDelete(null)
    },
  })

  const filteredUsers = useMemo(() => {
    const users = usersQuery.data ?? []
    const term = search.trim().toLocaleLowerCase()
    if (!term) return users
    return users.filter((user) =>
      `${user.firstName} ${user.lastName} ${user.username} ${user.phoneNumber}`
        .toLocaleLowerCase()
        .includes(term),
    )
  }, [search, usersQuery.data])

  function closeCreateDialog() {
    setDialogOpen(false)
    setForm(initialForm)
    createMutation.reset()
  }

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    createMutation.mutate(form)
  }

  if (!canList) {
    return (
      <div className="page-stack">
        <PageHeading description={t('admin.subtitle')} title={t('admin.title')} />
        <GlassCard className="content-card">
          <ErrorState
            description={t('admin.noPermission')}
            title={t('admin.accessDenied')}
          />
        </GlassCard>
      </div>
    )
  }

  if (usersQuery.isPending) return <Loading label={t('common.loading')} />

  if (usersQuery.isError) {
    return (
      <div className="page-stack">
        <PageHeading description={t('admin.subtitle')} title={t('admin.title')} />
        <GlassCard className="content-card">
          <ErrorState
            description={usersQuery.error.message}
            onRetry={() => void usersQuery.refetch()}
            title={t('common.loadError')}
          />
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <div className="page-heading-row">
        <PageHeading description={t('admin.subtitle')} title={t('admin.title')} />
        {canCreate && (
          <Button onClick={() => setDialogOpen(true)}>
            <UserPlus aria-hidden="true" size={17} /> {t('admin.addUser')}
          </Button>
        )}
      </div>

      <section className="stat-grid admin-stat-grid">
        <StatCard
          compact
          icon={Users}
          label={t('admin.totalUsers')}
          value={usersQuery.data?.length ?? 0}
        />
        <StatCard
          compact
          icon={ShieldCheck}
          label={t('admin.access')}
          tone="green"
          value={t('admin.permissionBased')}
        />
      </section>

      <GlassCard className="admin-users-card">
        <div className="admin-toolbar">
          <div>
            <p className="panel-eyebrow">{t('admin.directory')}</p>
            <h2>{t('admin.userManagement')}</h2>
          </div>
          <div className="admin-search">
            <Input
              label={t('admin.searchUsers')}
              leadingIcon={<Search size={16} />}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('admin.searchPlaceholder')}
              value={search}
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="progress-empty">
            <EmptyState
              description={search ? t('admin.noSearchResults') : t('admin.noUsers')}
              icon={<Users size={24} />}
              title={search ? t('admin.noResults') : t('admin.noUsersTitle')}
            />
          </div>
        ) : (
          <div className="admin-user-list">
            <div className="admin-user-list__head">
              <span>{t('admin.user')}</span>
              <span>{t('admin.username')}</span>
              <span>{t('admin.phone')}</span>
              <span>{t('admin.birthDate')}</span>
              {(canDelete || canReadUserAccess) && <span aria-label={t('admin.actions')} />}
            </div>
            {filteredUsers.map((user) => (
              <div className="admin-user-row" key={user.id}>
                <div className="admin-user-identity">
                  <span className="profile-menu__avatar"><Users aria-hidden="true" size={16} /></span>
                  <span>
                    {user.firstName} {user.lastName}
                    <small>{user.username}</small>
                  </span>
                </div>
                <span className="admin-user-row__username">{user.username}</span>
                <span>{user.phoneNumber}</span>
                <span>{user.birthDate}</span>
                {(canDelete || canReadUserAccess) && (
                  <div className="admin-user-row__actions">
                  {canReadUserAccess && (
                    <button
                      aria-label={t('admin.viewAccess', { name: user.username })}
                      className="icon-button"
                      onClick={() => setSelectedUserId(user.id)}
                      type="button"
                    >
                      <ShieldCheck aria-hidden="true" size={16} />
                    </button>
                  )}
                  {canDelete && (
                  <button
                    aria-label={t('admin.deleteUser', { name: user.username })}
                    className="icon-button admin-delete"
                    onClick={() => {
                      deleteMutation.reset()
                      setPendingDelete(user.id)
                    }}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                  )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {deleteMutation.isError && (
          <p className="inline-error" role="alert">{deleteMutation.error.message}</p>
        )}
        <p className="data-note">{t('admin.dataNote')}</p>
      </GlassCard>

      <Modal onClose={closeCreateDialog} open={dialogOpen} title={t('admin.createTitle')}>
        <form className="admin-form" onSubmit={submitCreate}>
          <div className="admin-form__pair">
            <Input
              autoComplete="given-name"
              label={t('admin.firstName')}
              maxLength={32}
              onChange={(event) => setForm({ ...form, firstName: event.target.value })}
              required
              value={form.firstName}
            />
            <Input
              autoComplete="family-name"
              label={t('admin.lastName')}
              maxLength={32}
              onChange={(event) => setForm({ ...form, lastName: event.target.value })}
              required
              value={form.lastName}
            />
          </div>
          <Input
            autoComplete="username"
            label={t('admin.username')}
            maxLength={64}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            required
            value={form.username}
          />
          <div className="admin-form__pair">
            <Select
              label={t('admin.gender')}
              onChange={(event) => {
                if (event.target.value === 'male' || event.target.value === 'female') {
                  setForm({ ...form, gender: event.target.value })
                }
              }}
              options={[
                { value: 'male', label: t('admin.male') },
                { value: 'female', label: t('admin.female') },
              ]}
              value={form.gender}
            />
            <Input
              label={t('admin.birthDate')}
              onChange={(event) => setForm({ ...form, birthDate: event.target.value })}
              required
              type="date"
              value={form.birthDate}
            />
          </div>
          <div className="admin-form__pair">
            <Input
              autoComplete="tel"
              label={t('admin.phone')}
              maxLength={32}
              onChange={(event) => setForm({ ...form, phoneNumber: event.target.value })}
              required
              value={form.phoneNumber}
            />
            <Input
              autoComplete="new-password"
              label={t('admin.password')}
              maxLength={128}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              type="password"
              value={form.password}
            />
          </div>
          {createMutation.isError && (
            <p className="inline-error" role="alert">{createMutation.error.message}</p>
          )}
          <div className="modal-form__actions">
            <Button onClick={closeCreateDialog} type="button" variant="ghost">
              {t('common.cancel')}
            </Button>
            <Button loading={createMutation.isPending} type="submit">
              {t('admin.createUser')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        cancelLabel={t('common.cancel')}
        confirmLabel={t('admin.delete')}
        description={t('admin.confirmDeleteDescription')}
        error={deleteMutation.error?.message}
        loading={deleteMutation.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete !== null) deleteMutation.mutate(pendingDelete)
        }}
        open={pendingDelete !== null}
        title={t('admin.confirmDelete')}
      />

      <Modal
        onClose={() => setSelectedUserId(null)}
        open={selectedUserId !== null}
        title={t('admin.rolePermissions')}
      >
        {userAccessQuery.isPending && <Loading label={t('common.loading')} />}
        {userAccessQuery.isError && (
          <ErrorState
            description={userAccessQuery.error.message}
            onRetry={() => void userAccessQuery.refetch()}
            title={t('common.loadError')}
          />
        )}
        {userAccessQuery.isSuccess && (
          <div className="access-details">
            <section>
              <h3>{t('admin.roles')}</h3>
              {userAccessQuery.data.roles.length > 0 ? (
                <ul>
                  {userAccessQuery.data.roles.map(({ role, roleId }) => (
                    <li key={roleId}>
                      <strong>{role.title}</strong>
                      {role.description && <span>{role.description}</span>}
                    </li>
                  ))}
                </ul>
              ) : <p>{t('admin.noRoles')}</p>}
            </section>
            <section>
              <h3>{t('admin.directPermissions')}</h3>
              {userAccessQuery.data.permissions.length > 0 ? (
                <ul>
                  {userAccessQuery.data.permissions.map((item) => (
                    <li key={item.permissionId}>
                      <code>{item.permission.resource}:{item.permission.action}</code>
                      <span className={item.isAllowed ? 'permission-allowed' : 'permission-denied'}>
                        {t(item.isAllowed ? 'admin.allowed' : 'admin.denied')}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : <p>{t('admin.noDirectPermissions')}</p>}
            </section>
          </div>
        )}
      </Modal>
    </div>
  )
}
