import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { MessageCircle, UserCheck, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { PageContainer } from '@/components/PageContainer'
import { ProfileActivity } from '@/components/ProfileActivity'
import { ProfileCounts } from '@/components/ProfileCounts'
import { useAuth } from '@/context/AuthContext'
import * as usersService from '@/services/usersService'
import { formatDate, getInitials, useDocumentTitle } from '@/utils/helpers'

// Perfil público de outra pessoa, com botão de seguir
export default function UserProfile() {
  const { userId } = useParams()
  const { user, loading } = useAuth()
  const location = useLocation()
  const [profile, setProfile] = useState(null) // null = carregando
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [toggling, setToggling] = useState(false)
  useDocumentTitle(profile?.name ?? 'Perfil')

  // espera a sessão para a API saber quem está vendo (isFollowing)
  useEffect(() => {
    if (loading) return
    let ignore = false

    async function load() {
      try {
        const data = await usersService.get(userId)
        if (ignore) return
        setProfile(data)
        setError(null)
      } catch (err) {
        if (!ignore) setError(err)
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [userId, loading, reload])

  async function toggleFollow() {
    setToggling(true)
    // atualização otimista: muda o botão e o contador na hora; se falhar, volta ao que estava
    const before = profile
    setProfile({
      ...before,
      isFollowing: !before.isFollowing,
      _count: { ...before._count, followers: before._count.followers + (before.isFollowing ? -1 : 1) },
    })
    try {
      const { following, followersCount } = await usersService.toggleFollow(userId)
      setProfile((current) => ({
        ...current,
        isFollowing: following,
        _count: { ...current._count, followers: followersCount },
      }))
    } catch {
      setProfile(before)
      toast.error('Não foi possível atualizar. Tente novamente.')
    }
    setToggling(false)
  }

  // o próprio perfil fica em /perfil
  if (user?.id === userId) return <Navigate to="/perfil" replace />

  function renderContent() {
    if (error?.response?.status === 404) return (
      <EmptyState icon={Users} title="Usuário não encontrado">
        <Button asChild variant="outline"><Link to="/comunidade">Voltar à Comunidade</Link></Button>
      </EmptyState>
    )
    if (error) return <ErrorState error={error} onRetry={() => { setError(null); setProfile(null); setReload((v) => v + 1) }} title="Não foi possível carregar o perfil" />
    if (profile === null || loading) return <Skeleton className="h-28 w-full" />

    return (
      <section aria-label="Dados do perfil" className="flex flex-wrap items-center gap-4">
        <Avatar className="size-16">
          <AvatarImage src={profile.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" />
          <AvatarFallback className="bg-primary text-xl font-medium text-primary-foreground">{getInitials(profile.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold">{profile.name}</h1>
          {profile.createdAt && <p className="text-sm text-muted-foreground">Membro desde {formatDate(profile.createdAt)}</p>}
          <ProfileCounts userId={profile.id} counts={profile._count} />
        </div>
        {/* o backend exige que os dois se sigam; aqui só dá para saber se eu sigo */}
        {user && profile.isFollowing && (
          <Button asChild variant="outline" className="h-11 px-5">
            <Link to={`/mensagens/${userId}`}><MessageCircle /> Mensagem</Link>
          </Button>
        )}
        {user ? (
          <Button
            className="h-11 px-5"
            variant={profile.isFollowing ? 'outline' : 'default'}
            onClick={toggleFollow}
            disabled={toggling}
            aria-pressed={profile.isFollowing}
          >
            {profile.isFollowing ? <><UserCheck /> Seguindo</> : <><UserPlus /> Seguir</>}
          </Button>
        ) : (
          <Button asChild className="h-11 px-5">
            <Link to="/entrar" state={{ from: location }}>Seguir</Link>
          </Button>
        )}
      </section>
    )
  }

  return (
    <PageContainer className="max-w-2xl">
      {renderContent()}
      {profile && !error && <ProfileActivity publicProfile userId={userId} counts={profile._count} authLoading={loading} />}
    </PageContainer>
  )
}
