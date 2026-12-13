import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Clapperboard, PlayCircle, SearchX, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { AddToListMenu } from '@/components/AddToListMenu'
import { EmptyState } from '@/components/EmptyState'
import { ErrorState } from '@/components/ErrorState'
import { PageContainer } from '@/components/PageContainer'
import { PosterImage } from '@/components/PosterImage'
import { RatingBadge } from '@/components/RatingBadge'
import { TrailerModal } from '@/components/TrailerModal'
import { useAuth } from '@/context/AuthContext'
import * as libraryService from '@/services/libraryService'
import { getDetails, imageUrl } from '@/services/tmdbService'
import { cn, formatRuntime, getYear, MEDIA_TYPE_LABEL, notifyError, STATUSES, useDocumentTitle } from '@/utils/helpers'

// Comentário do título (o texto só é salvo ao clicar no botão)
function CommentField({ item, onSave, saving }) {
  const [comment, setComment] = useState(item.comment ?? '')
  const changed = comment !== (item.comment ?? '')
  return (
    <div className="grid gap-2">
      <label htmlFor="library-comment" className="text-sm font-medium">Comentário</label>
      <Textarea
        id="library-comment"
        value={comment}
        maxLength={500}
        onChange={(event) => setComment(event.target.value)}
        placeholder="O que você achou?"
        rows={4}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{comment.length}/500</span>
        <Button className="h-11 px-4" disabled={!changed || saving} onClick={() => onSave(comment.trim() || null)}>
          Salvar comentário
        </Button>
      </div>
    </div>
  )
}

// Painel "Minha biblioteca": status, favorito, nota, comentário e listas
function LibraryPanel({ media }) {
  const { user } = useAuth()
  const location = useLocation()
  const [item, setItem] = useState(undefined) // undefined = carregando, null = título não salvo
  const [saving, setSaving] = useState(false)
  const [reload, setReload] = useState(0)

  // pergunta à API se o usuário já salvou este título (quando o painel abre e depois de cada alteração)
  useEffect(() => {
    if (!user) return

    async function loadItem() {
      try {
        setItem(await libraryService.byTitle(media.mediaType, media.tmdbId))
      } catch (error) {
        notifyError(error)
      }
    }

    loadItem()
  }, [user, media.mediaType, media.tmdbId, reload])

  // executa uma ação, avisa o resultado e recarrega a biblioteca
  async function run(action, successMessage) {
    setSaving(true)
    try {
      await action()
      toast.success(successMessage)
      setReload(reload + 1)
    } catch (error) {
      notifyError(error)
    }
    setSaving(false)
  }

  function changeStatus(status) {
    const label = STATUSES.find((entry) => entry.value === status).label
    if (item) run(() => libraryService.update(item.id, { status }), `Status: ${label}`)
    else run(() => libraryService.add(media, status), `Salvo em “${label}”`)
  }

  return (
    <section aria-labelledby="library-heading" className="grid content-start gap-5 self-start rounded-xl border border-border bg-card p-5">
      <h2 id="library-heading" className="text-lg font-semibold">Minha biblioteca</h2>

      {!user ? (
        <div className="grid gap-3">
          <p className="text-sm text-muted-foreground">Entre para salvar este título, dar nota e montar listas.</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="h-11 px-5"><Link to="/entrar" state={{ from: location }}>Entrar</Link></Button>
            <Button asChild variant="outline" className="h-11 px-5"><Link to="/cadastrar" state={{ from: location }}>Criar conta</Link></Button>
          </div>
        </div>
      ) : item === undefined ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <>
          {/* escolha do status */}
          <div role="radiogroup" aria-label="Status" className="grid grid-cols-2 gap-2">
            {STATUSES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={item?.status === value}
                disabled={saving}
                onClick={() => changeStatus(value)}
                className={cn(
                  'flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm transition-colors disabled:opacity-50',
                  item?.status === value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
          {!item && <p className="text-sm text-muted-foreground">Escolha um status para salvar na sua biblioteca.</p>}
          {item && (
            <>
              <Button
                variant="outline"
                className="h-11 justify-start px-4"
                aria-pressed={item.isFavorite}
                onClick={() =>
                  run(
                    () => libraryService.update(item.id, { isFavorite: !item.isFavorite }),
                    item.isFavorite ? 'Removido dos favoritos' : 'Adicionado aos favoritos',
                  )
                }
              >
                <Star className={cn(item.isFavorite && 'fill-primary text-primary')} />
                {item.isFavorite ? 'Favorito' : 'Favoritar'}
              </Button>

              {/* nota de 1 a 10; clicar na nota atual limpa a avaliação */}
              <div className="grid gap-2">
                <span className="text-sm font-medium">Minha nota</span>
                <div role="radiogroup" aria-label="Minha nota" className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                    const active = item.rating === score
                    const rating = active ? null : score
                    return (
                      <button
                        key={score}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`Nota ${score}`}
                        disabled={saving}
                        onClick={() =>
                          run(() => libraryService.update(item.id, { rating }), rating ? `Nota ${rating} salva` : 'Nota removida')
                        }
                        className={cn(
                          'min-h-11 rounded-lg border text-sm font-medium transition-colors disabled:opacity-50',
                          active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted',
                        )}
                      >
                        {score}
                      </button>
                    )
                  })}
                </div>
              </div>

              <CommentField
                key={item.id}
                item={item}
                saving={saving}
                onSave={(comment) => run(() => libraryService.update(item.id, { comment }), 'Comentário salvo')}
              />
              <div className="flex flex-wrap gap-2">
                <AddToListMenu media={media} />
                <Button
                  variant="destructive"
                  className="h-11 px-4"
                  disabled={saving}
                  onClick={() => run(() => libraryService.remove(item.id), 'Removido da biblioteca')}
                >
                  <Trash2 /> Remover da biblioteca
                </Button>
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

// Lista de onde assistir (streaming, alugar ou comprar)
function Providers({ title, providers }) {
  if (!providers.length) return null
  return (
    <div>
      <h3 className="mb-2 text-sm text-muted-foreground">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {providers.map((provider) => (
          <li key={provider.id}>
            {provider.logoPath ? (
              <img src={imageUrl(provider.logoPath, 'w185')} alt={provider.name} title={provider.name} loading="lazy" className="size-11 rounded-lg" />
            ) : (
              <span className="text-sm">{provider.name}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Details({ mediaType, tmdbId }) {
  const [media, setMedia] = useState(null)
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [trailerOpen, setTrailerOpen] = useState(false)
  const isValidId = /^\d+$/.test(tmdbId)
  useDocumentTitle(media?.title)

  // busca os detalhes do título quando a página abre
  useEffect(() => {
    if (!isValidId) return

    async function loadDetails() {
      try {
        setMedia(await getDetails(mediaType, tmdbId))
      } catch (error) {
        setError(error)
      }
    }

    loadDetails()
  }, [mediaType, tmdbId, isValidId, reload])

  function retry() {
    setError(null)
    setReload(reload + 1)
  }

  if (!isValidId || error?.response?.status === 404) {
    return (
      <PageContainer>
        <EmptyState icon={SearchX} title="Título não encontrado" description="Esse filme ou série não existe no catálogo." />
      </PageContainer>
    )
  }
  if (error) return <PageContainer><ErrorState error={error} onRetry={retry} /></PageContainer>
  if (!media) {
    return (
      <PageContainer aria-busy="true" aria-label="Carregando">
        <div className="grid gap-8 md:grid-cols-[240px_minmax(0,1fr)]">
          <Skeleton className="aspect-[2/3] w-full max-w-60" />
          <div className="grid content-start gap-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </PageContainer>
    )
  }

  const backdrop = imageUrl(media.backdropPath, 'w1280')
  const meta = [
    getYear(media.releaseDate),
    media.runtime ? formatRuntime(media.runtime) : null,
    media.seasons ? `${media.seasons} ${media.seasons === 1 ? 'temporada' : 'temporadas'} · ${media.episodes} episódios` : null,
  ].filter(Boolean)

  return (
    <>
      <div className="relative">
        {backdrop && (
          <div className="absolute inset-0 -z-0 h-72 overflow-hidden sm:h-96" aria-hidden>
            <img src={backdrop} alt="" decoding="async" className="size-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
          </div>
        )}
        <PageContainer className="relative">
          <div className="grid gap-6 pt-16 md:grid-cols-[240px_minmax(0,1fr)] md:gap-8 md:pt-24">
            <div className="mx-auto w-48 md:w-full"><PosterImage path={media.posterPath} title={media.title} size="w342" /></div>
            <div className="grid content-start gap-4">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {media.title} {getYear(media.releaseDate) && <span className="font-normal text-muted-foreground">({getYear(media.releaseDate)})</span>}
                </h1>
                {media.tagline && <p className="mt-1 text-muted-foreground italic">{media.tagline}</p>}
              </div>
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <li>{MEDIA_TYPE_LABEL[media.mediaType]}</li>
                {meta.map((entry) => <li key={entry}>{entry}</li>)}
                <li className="text-base text-foreground"><RatingBadge rating={media.rating} /></li>
              </ul>
              {media.genres.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {media.genres.map((genre) => (
                    <li key={genre} className="rounded-full border border-border px-3 py-1 text-xs">{genre}</li>
                  ))}
                </ul>
              )}
              <section aria-labelledby="synopsis">
                <h2 id="synopsis" className="mb-1 text-lg font-semibold">Sinopse</h2>
                <p className="max-w-3xl leading-relaxed text-muted-foreground">{media.overview || 'Sinopse indisponível em português.'}</p>
              </section>
              {media.trailerKey && (
                <div>
                  <Button className="h-11 px-5" onClick={() => setTrailerOpen(true)}>
                    <PlayCircle /> Ver trailer
                  </Button>
                  <TrailerModal videoKey={media.trailerKey} open={trailerOpen} onOpenChange={setTrailerOpen} title={media.title} />
                </div>
              )}
            </div>
          </div>
        </PageContainer>
      </div>

      <PageContainer className="grid gap-10 pt-0 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid min-w-0 content-start gap-8">
          {(media.providers.flatrate.length > 0 || media.providers.rent.length > 0 || media.providers.buy.length > 0) && (
            <section aria-labelledby="providers" className="grid gap-4">
              <h2 id="providers" className="text-lg font-semibold">Onde assistir (Brasil)</h2>
              <Providers title="Streaming" providers={media.providers.flatrate} />
              <Providers title="Alugar" providers={media.providers.rent} />
              <Providers title="Comprar" providers={media.providers.buy} />
            </section>
          )}
          {media.cast.length > 0 && (
            <section aria-labelledby="cast">
              <h2 id="cast" className="mb-3 text-lg font-semibold">Elenco principal</h2>
              <ul className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
                {media.cast.map((person) => (
                  <li key={person.id} className="w-28 shrink-0 snap-start">
                    {person.profilePath ? (
                      <img src={imageUrl(person.profilePath, 'w185')} alt={person.name} loading="lazy" decoding="async" className="aspect-[2/3] w-full rounded-lg object-cover" />
                    ) : (
                      <div className="flex aspect-[2/3] w-full items-center justify-center rounded-lg bg-card text-muted-foreground"><Clapperboard aria-hidden /></div>
                    )}
                    <p className="mt-2 text-sm leading-tight font-medium">{person.name}</p>
                    <p className="text-xs text-muted-foreground">{person.character}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <LibraryPanel media={media} />
      </PageContainer>
    </>
  )
}

export default function MediaDetails() {
  const { tmdbId } = useParams()
  const mediaType = useLocation().pathname.startsWith('/serie/') ? 'SERIES' : 'MOVIE'

  // o key faz a tela começar do zero quando o usuário vai de um título para outro
  return <Details key={`${mediaType}-${tmdbId}`} mediaType={mediaType} tmdbId={tmdbId} />
}
