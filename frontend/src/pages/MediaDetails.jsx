import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  Clapperboard,
  PlayCircle,
  Plus,
  SearchX,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { AddToListMenu } from "@/components/AddToListMenu";
import { ComingSoon } from "@/components/ComingSoon";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { PageContainer } from "@/components/PageContainer";
import { PosterImage } from "@/components/PosterImage";
import { RatingBadge } from "@/components/RatingBadge";
import { TrailerModal } from "@/components/TrailerModal";
import { useAuth } from "@/context/AuthContext";
import * as libraryService from "@/services/libraryService";
import { getDetails, imageSrcSet, imageUrl } from "@/services/tmdbService";
import {
  cn,
  formatRuntime,
  getYear,
  loginPath,
  MEDIA_TYPE_LABEL,
  notifyError,
  STATUSES,
  useDocumentTitle,
} from "@/utils/helpers";

// Comentário do título (o texto só é salvo ao clicar no botão)
function CommentField({ item, onSave, saving }) {
  const [comment, setComment] = useState(item.comment ?? "");
  const changed = comment !== (item.comment ?? "");
  return (
    <div className="grid gap-2">
      <label htmlFor="library-comment" className="text-sm font-medium">
        Minhas anotações (privadas)
      </label>
      <p
        id="library-comment-hint"
        className="-mt-1 text-sm text-muted-foreground"
      >
        Só você vê isso
      </p>
      <Textarea
        id="library-comment"
        value={comment}
        maxLength={500}
        onChange={(event) => setComment(event.target.value)}
        placeholder="O que você achou?"
        aria-describedby="library-comment-hint"
        rows={4}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">
          {comment.length}/500
        </span>
        <Button
          className="h-11 px-4"
          disabled={!changed || saving}
          onClick={() => onSave(comment.trim() || null)}
        >
          Salvar anotações
        </Button>
      </div>
    </div>
  );
}

// Guarda o título na biblioteca do usuário (usado pela ação rápida e pelo painel completo)
function useLibraryItem(media) {
  const { user } = useAuth();
  const [item, setItem] = useState(undefined); // undefined = carregando, null = título não salvo
  const [itemError, setItemError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);
  const mediaType = media?.mediaType;
  const tmdbId = media?.tmdbId;

  // pergunta à API se o usuário já salvou este título (ao abrir e depois de cada alteração)
  useEffect(() => {
    if (!user || !tmdbId) return;
    let ignore = false;

    async function loadItem() {
      try {
        const found = await libraryService.byTitle(mediaType, tmdbId);
        if (ignore) return;
        setItem(found ?? null);
        setItemError(null);
      } catch (error) {
        if (ignore) return;
        // 404 = "ainda não está na biblioteca" (normal); qualquer outro erro é falha de verdade
        if (error.response?.status === 404) {
          setItem(null);
          setItemError(null);
        } else {
          setItemError(error);
        }
      }
    }

    loadItem();
    return () => {
      ignore = true;
    };
  }, [user, mediaType, tmdbId, reload]);

  // executa uma ação e recarrega a biblioteca. Só mostra toast se vier mensagem (ações raras ou destrutivas)
  async function run(action, successMessage) {
    setSaving(true);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
      setReload((value) => value + 1);
    } catch (error) {
      notifyError(error);
    }
    setSaving(false);
  }

  function changeStatus(status) {
    if (item) run(() => libraryService.update(item.id, { status }));
    else run(() => libraryService.add(media, status));
  }

  function toggleFavorite() {
    run(() => libraryService.update(item.id, { isFavorite: !item.isFavorite }));
  }

  function retry() {
    setItemError(null);
    setItem(undefined);
    setReload((value) => value + 1);
  }

  return {
    user,
    item,
    itemError,
    saving,
    run,
    changeStatus,
    toggleFavorite,
    retry,
  };
}

// Ação principal no topo da página (e na barra fixa do celular):
// "Quero assistir" se o título ainda não está salvo; senão, o status atual e o favorito
function QuickAction({ lib, compact = false }) {
  const location = useLocation();
  const { user, item, itemError, saving, changeStatus, toggleFavorite } = lib;

  if (!user) {
    return (
      <Button asChild className="h-12 px-6 text-base">
        <Link to={loginPath(location.pathname)}>Entrar para salvar</Link>
      </Button>
    );
  }
  if (itemError) return null;
  if (item === undefined) return <Skeleton className="h-12 w-48" />;
  if (!item) {
    return (
      <Button
        className="h-12 px-6 text-base"
        disabled={saving}
        onClick={() => changeStatus("WANT_TO_WATCH")}
      >
        <Plus /> Quero assistir
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Select
        value={item.status}
        onValueChange={changeStatus}
        disabled={saving}
      >
        <SelectTrigger
          className={cn("h-12 text-base", compact ? "w-full min-w-44" : "w-56")}
          aria-label="Status na biblioteca"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        size="icon"
        className="size-12 shrink-0"
        aria-label={item.isFavorite ? "Remover dos favoritos" : "Favoritar"}
        aria-pressed={item.isFavorite}
        disabled={saving}
        onClick={toggleFavorite}
      >
        <Star className={cn(item.isFavorite && "fill-primary text-primary")} />
      </Button>
    </div>
  );
}

// Painel "Minha biblioteca": status, favorito, nota, anotações e listas
function LibraryPanel({ media, lib }) {
  const location = useLocation();
  const { user, item, itemError, saving, run, changeStatus, retry } = lib;

  return (
    <section
      aria-labelledby="library-heading"
      className="grid content-start gap-5 self-start rounded-xl border border-border bg-card p-5"
    >
      <h2 id="library-heading" className="text-lg font-semibold">
        Minha biblioteca
      </h2>

      {!user ? (
        <div className="grid gap-3">
          <p className="text-sm text-muted-foreground">
            Entre para salvar na biblioteca, dar nota e montar listas.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="h-11 px-5">
              <Link to={loginPath(location.pathname)}>Entrar</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 px-5">
              <Link
                to={`/cadastrar?next=${encodeURIComponent(location.pathname)}`}
              >
                Criar conta
              </Link>
            </Button>
          </div>
        </div>
      ) : itemError ? (
        <ErrorState
          error={itemError}
          title="Não foi possível carregar sua biblioteca"
          onRetry={retry}
        />
      ) : item === undefined ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <>
          {/* escolha do status */}
          <div
            role="radiogroup"
            aria-label="Status"
            className="grid grid-cols-2 gap-2"
          >
            {STATUSES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={item?.status === value}
                disabled={saving}
                onClick={() => changeStatus(value)}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm transition-colors disabled:opacity-50",
                  item?.status === value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:bg-muted",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
          {!item && (
            <p className="text-sm text-muted-foreground">
              Escolha um status para salvar na sua biblioteca.
            </p>
          )}
          {item && (
            <>
              <Button
                variant="outline"
                className="h-11 justify-start px-4"
                aria-pressed={item.isFavorite}
                onClick={lib.toggleFavorite}
              >
                <Star
                  className={cn(item.isFavorite && "fill-primary text-primary")}
                />
                {item.isFavorite ? "Favorito" : "Favoritar"}
              </Button>

              {/* nota de 1 a 10; clicar na nota atual limpa a avaliação */}
              <div className="grid gap-2">
                <span className="text-sm font-medium">Minha nota</span>
                <div
                  role="radiogroup"
                  aria-label="Minha nota"
                  className="grid grid-cols-5 gap-2 sm:grid-cols-10"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                    const active = item.rating === score;
                    const rating = active ? null : score;
                    return (
                      <button
                        key={score}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`Nota ${score}`}
                        disabled={saving}
                        onClick={() =>
                          run(() => libraryService.update(item.id, { rating }))
                        }
                        className={cn(
                          "min-h-11 rounded-lg border text-sm font-medium transition-colors disabled:opacity-50",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card hover:bg-muted",
                        )}
                      >
                        {score}
                      </button>
                    );
                  })}
                </div>
              </div>

              <CommentField
                key={item.id}
                item={item}
                saving={saving}
                onSave={(comment) =>
                  run(
                    () => libraryService.update(item.id, { comment }),
                    "Anotações salvas",
                  )
                }
              />
              <div className="flex flex-wrap gap-2">
                <AddToListMenu media={media} />
                <Button
                  variant="destructive"
                  className="h-11 px-4"
                  disabled={saving}
                  onClick={() =>
                    run(
                      () => libraryService.remove(item.id),
                      "Removido da biblioteca",
                    )
                  }
                >
                  <Trash2 /> Remover da biblioteca
                </Button>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}

// Lista de onde assistir (streaming, alugar ou comprar)
function Providers({ title, providers }) {
  if (!providers.length) return null;
  return (
    <div>
      <h3 className="mb-2 text-sm text-muted-foreground">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {providers.map((provider) => (
          <li key={provider.id}>
            {provider.logoPath ? (
              <img
                src={imageUrl(provider.logoPath, "w185")}
                alt={`Disponível em ${provider.name}`}
                title={provider.name}
                width="44"
                height="44"
                loading="lazy"
                className="size-11 rounded-lg"
              />
            ) : (
              <span className="text-sm">{provider.name}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Details({ mediaType, tmdbId }) {
  const [media, setMedia] = useState(null);
  console.log("Media details:", media);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const isValidId = /^\d+$/.test(tmdbId);
  const lib = useLibraryItem(media);
  useDocumentTitle(media?.title);

  // busca os detalhes do título quando a página abre
  useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetails() {
      try {
        const details = await getDetails(mediaType, tmdbId);
        console.log("Id do tmdb: ", details.tmdbId);
        if (!ignore) setMedia(details);
      } catch (error) {
        if (!ignore) setError(error);
      }
    }

    loadDetails();
    return () => {
      ignore = true;
    };
  }, [mediaType, tmdbId, isValidId, reload]);

  function retry() {
    setError(null);
    setReload(reload + 1);
  }

  if (!isValidId || error?.response?.status === 404) {
    return (
      <PageContainer>
        <EmptyState
          icon={SearchX}
          title="Título não encontrado"
          description="Esse filme ou série não existe no catálogo."
        >
          <Button asChild className="h-11 px-6">
            <Link to="/explorar">Explorar títulos</Link>
          </Button>
        </EmptyState>
      </PageContainer>
    );
  }
  if (error)
    return (
      <PageContainer>
        <ErrorState error={error} onRetry={retry} />
      </PageContainer>
    );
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
    );
  }

  const backdrop = imageUrl(media.backdropPath, "w1280");
  const meta = [
    getYear(media.releaseDate),
    media.runtime ? formatRuntime(media.runtime) : null,
    media.seasons
      ? `${media.seasons} ${media.seasons === 1 ? "temporada" : "temporadas"} · ${media.episodes} episódios`
      : null,
  ].filter(Boolean);

  return (
    <>
      <div className="relative">
        {backdrop && (
          <div
            className="absolute inset-0 -z-0 h-72 overflow-hidden sm:h-96"
            aria-hidden
          >
            <img
              src={backdrop}
              srcSet={imageSrcSet(media.backdropPath, [
                ["w780", 780],
                ["w1280", 1280],
              ])}
              sizes="100vw"
              width="1280"
              height="720"
              alt=""
              decoding="async"
              className="size-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
          </div>
        )}
        {/* uma grade só: no celular tudo em uma coluna (hero, painel, seções); no desktop o painel ocupa a coluna da direita */}
        <PageContainer className="relative grid grid-cols-1 gap-8 pt-16 pb-28 md:pt-24 md:pb-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-8 lg:gap-y-10">
          <div className="min-w-0 grid gap-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8 xl:grid-cols-[240px_minmax(0,1fr)]">
            <div className="mx-auto w-48 md:w-full">
              <PosterImage
                path={media.posterPath}
                title={media.title}
                sizes="(min-width: 1280px) 240px, (min-width: 768px) 200px, 192px"
              />
            </div>
            <div className="grid content-start gap-4">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {media.title}{" "}
                  {getYear(media.releaseDate) && (
                    <span className="font-normal text-muted-foreground">
                      ({getYear(media.releaseDate)})
                    </span>
                  )}
                </h1>
                {media.tagline && (
                  <p className="mt-1 text-muted-foreground italic">
                    {media.tagline}
                  </p>
                )}
              </div>
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <li>{MEDIA_TYPE_LABEL[media.mediaType]}</li>
                {meta.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
                <li className="text-base text-foreground">
                  <RatingBadge rating={media.rating} />
                </li>
              </ul>
              {media.genres.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {media.genres.map((genre) => (
                    <li
                      key={genre}
                      className="rounded-full border border-border px-3 py-1 text-sm"
                    >
                      {genre}
                    </li>
                  ))}
                </ul>
              )}
              <section aria-labelledby="synopsis">
                <h2 id="synopsis" className="mb-1 text-lg font-semibold">
                  Sinopse
                </h2>
                <p className="max-w-3xl leading-relaxed text-muted-foreground">
                  {media.overview || "Sinopse indisponível em português."}
                </p>
              </section>
              <div className="flex flex-wrap items-center gap-3">
                <QuickAction lib={lib} />

                <Button asChild variant="outline" className="h-12 px-5">
                  <a
                    href={`https://vidsrc.sh/embed/movie/${media.tmdbId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <PlayCircle /> Assistir Agora
                  </a>
                </Button>

                {media.trailerKey && (
                  <Button
                    variant="outline"
                    className="h-12 px-5"
                    onClick={() => setTrailerOpen(true)}
                  >
                    <PlayCircle /> Ver trailer
                  </Button>
                )}
              </div>
              {media.trailerKey && (
                <div>
                  <TrailerModal
                    videoKey={media.trailerKey}
                    open={trailerOpen}
                    onOpenChange={setTrailerOpen}
                    title={media.title}
                  />
                </div>
              )}
            </div>
          </div>

          {/* painel: logo depois do hero no celular; coluna da direita (fixa ao rolar) no desktop */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto">
            <LibraryPanel media={media} lib={lib} />
          </div>

          <div className="grid min-w-0 grid-cols-1 content-start gap-8">
            {(media.providers.flatrate.length > 0 ||
              media.providers.rent.length > 0 ||
              media.providers.buy.length > 0) && (
              <section aria-labelledby="providers" className="grid gap-4">
                <h2 id="providers" className="text-lg font-semibold">
                  Onde assistir (Brasil)
                </h2>
                <p className="-mt-2 text-sm text-muted-foreground">
                  Dados de disponibilidade por JustWatch.
                </p>
                <Providers
                  title="Streaming"
                  providers={media.providers.flatrate}
                />
                <Providers title="Alugar" providers={media.providers.rent} />
                <Providers title="Comprar" providers={media.providers.buy} />
              </section>
            )}
            <section aria-labelledby="community" className="grid gap-2">
              <h2
                id="community"
                className="flex items-center gap-3 text-lg font-semibold"
              >
                O que a comunidade acha <ComingSoon />
              </h2>
              <p className="text-sm text-muted-foreground">
                Em breve você poderá ver comentários e avaliações de outras
                pessoas sobre este título.
              </p>
            </section>
            {media.cast.length > 0 && (
              <section aria-labelledby="cast">
                <h2 id="cast" className="mb-3 text-lg font-semibold">
                  Elenco principal
                </h2>
                <ul className="scrollbar-none -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0">
                  {media.cast.map((person) => (
                    <li key={person.id} className="w-28 shrink-0 snap-start">
                      {person.profilePath ? (
                        <img
                          src={imageUrl(person.profilePath, "w185")}
                          width="185"
                          height="278"
                          alt={person.name}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[2/3] w-full rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[2/3] w-full items-center justify-center rounded-lg bg-card text-muted-foreground">
                          <Clapperboard aria-hidden />
                        </div>
                      )}
                      <p className="mt-2 text-sm leading-tight font-medium">
                        {person.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {person.character}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </PageContainer>
      </div>

      {/* barra fixa no celular, logo acima do menu inferior */}
      <div
        className="fixed inset-x-0 z-30 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden"
        style={{ bottom: "calc(3.5rem + env(safe-area-inset-bottom))" }}
      >
        <QuickAction lib={lib} compact />
      </div>
    </>
  );
}

export default function MediaDetails() {
  const { tmdbId } = useParams();
  const mediaType = useLocation().pathname.startsWith("/serie/")
    ? "SERIES"
    : "MOVIE";

  // o key faz a tela começar do zero quando o usuário vai de um título para outro
  return (
    <Details
      key={`${mediaType}-${tmdbId}`}
      mediaType={mediaType}
      tmdbId={tmdbId}
    />
  );
}
