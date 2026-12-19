import { useEffect, useState } from 'react'
import { KeyRound, LogOut, Star, Trash2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ChangePasswordDialog } from '@/components/ChangePasswordDialog'
import { DeleteAccountDialog } from '@/components/DeleteAccountDialog'
import { ErrorState } from '@/components/ErrorState'
import { PageContainer } from '@/components/PageContainer'
import { PageHeader } from '@/components/PageHeader'
import { ProfileActivity } from '@/components/ProfileActivity'
import { ProfileCounts } from '@/components/ProfileCounts'
import { useAuth } from '@/context/AuthContext'
import * as statsService from '@/services/statsService'
import { formatDate, getInitials, STATUSES, useDocumentTitle } from '@/utils/helpers'

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        {Icon && <Icon className="size-4" aria-hidden />} {label}
      </p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
    </div>
  )
}

export default function Profile() {
  useDocumentTitle('Perfil')
  const { user, logout } = useAuth()
  const [stats, setStats] = useState(null) // null = carregando
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [changingPassword, setChangingPassword] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)

  // carrega as estatísticas da API
  useEffect(() => {
    let ignore = false

    async function loadData() {
      try {
        const data = await statsService.getStats()
        if (!ignore) setStats(data)
      } catch (error) {
        if (!ignore) setError(error)
      }
    }

    loadData()
    return () => {
      ignore = true
    }
  }, [reload])

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  return (
    <PageContainer>
      <PageHeader title="Perfil" />
      <section aria-label="Dados da conta" className="mb-8 flex items-center gap-4">
        <Avatar className="size-16">
          <AvatarImage src={user.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
          <AvatarFallback className="bg-primary text-xl font-medium text-primary-foreground">{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold">{user.name}</p>
          <p className="truncate text-muted-foreground">{user.email}</p>
          {user.createdAt && <p className="text-sm text-muted-foreground">Membro desde {formatDate(user.createdAt)}</p>}
          <ProfileCounts userId={user.id} counts={user._count} />
        </div>
      </section>

      <section aria-labelledby="stats-heading" className="mb-8">
        <h2 id="stats-heading" className="mb-3 text-lg font-semibold">Estatísticas</h2>
        {error ? (
          <ErrorState error={error} onRetry={retry} />
        ) : stats === null ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-24 w-full" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <StatCard label="Total na biblioteca" value={stats.total} />
            {STATUSES.filter(({ value }) => value !== 'DROPPED').map(({ value, label, icon }) => (
              <StatCard key={value} label={label} value={stats.byStatus[value]} icon={icon} />
            ))}
            <StatCard label="Favoritos" value={stats.favorites} icon={Star} />
            <StatCard label="Nota média" value={stats.averageRating !== null ? String(stats.averageRating).replace('.', ',') : '—'} />
          </div>
        )}
      </section>

      <Separator className="mb-8" />
      <div className="mb-8 max-w-2xl">
        <ProfileActivity userId={user.id} counts={user._count} />
      </div>

      <Separator className="mb-8" />
      <section aria-labelledby="account-heading" className="grid max-w-md gap-4">
        <h2 id="account-heading" className="text-lg font-semibold">Conta</h2>
        <Button variant="outline" className="h-11 justify-start px-4" onClick={() => setChangingPassword(true)}><KeyRound /> Alterar senha</Button>
        <Button variant="outline" className="h-11 justify-start px-4" onClick={logout}><LogOut /> Sair</Button>
        <Button variant="destructive" className="h-11 justify-start px-4" onClick={() => setDeletingAccount(true)}><Trash2 /> Excluir conta</Button>
      </section>
    <ChangePasswordDialog open={changingPassword} onOpenChange={setChangingPassword} />
    <DeleteAccountDialog open={deletingAccount} onOpenChange={setDeletingAccount} />
    </PageContainer>
  )
}
