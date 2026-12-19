import { lazy, Suspense, useEffect } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router-dom'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Loading } from '@/components/Loading'
import { MobileNav } from '@/components/MobileNav'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { getNextPath, loginPath } from '@/utils/helpers'

// Cada página é carregada só quando é aberta (deixa o primeiro carregamento mais leve)
const Explore = lazy(() => import('@/pages/Explore'))
const Home = lazy(() => import('@/pages/Home'))
const Community = lazy(() => import('@/pages/Community'))
const Library = lazy(() => import('@/pages/Library'))
const AuthCallback = lazy(() => import('@/pages/AuthCallback'))
const ListDetails = lazy(() => import('@/pages/ListDetails'))
const Lists = lazy(() => import('@/pages/Lists'))
const Login = lazy(() => import('@/pages/Login'))
const MediaDetails = lazy(() => import('@/pages/MediaDetails'))
const Messages = lazy(() => import('@/pages/Messages'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const PostDetails = lazy(() => import('@/pages/PostDetails'))
const Profile = lazy(() => import('@/pages/Profile'))
const Register = lazy(() => import('@/pages/Register'))
const RouteError = lazy(() => import('@/pages/RouteError'))
const Search = lazy(() => import('@/pages/Search'))
const UserProfile = lazy(() => import('@/pages/UserProfile'))

// Raiz do app: o AuthProvider fica aqui dentro do roteador porque usa o useNavigate
function Root() {
  return (
    <AuthProvider>
      <Outlet />
      <ScrollRestoration />
      <Toaster position="top-center" />
    </AuthProvider>
  )
}

// Estrutura de todas as telas: cabeçalho, conteúdo da página, rodapé e menu do celular
function Layout() {
  const { pathname } = useLocation()

  // ao trocar de página, leva o foco para o conteúdo (leitores de tela anunciam a nova página)
  useEffect(() => {
    document.getElementById('conteudo')?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="flex-1 pb-20 outline-none md:pb-0">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <MobileNav />
    </div>
  )
}

// Páginas só para quem está logado. Quem não está vai para /entrar (guardando a página de origem).
function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />
  if (!user) return <Navigate to={loginPath(location.pathname + location.search)} replace />
  return <Outlet />
}

// Páginas só para visitantes (login e cadastro). Quem já entrou volta para onde estava.
function GuestOnly() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />
  if (user) return <Navigate to={getNextPath(location)} replace />
  return <Outlet />
}

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Home /> },
          { path: 'explorar', element: <Explore /> },
          { path: 'buscar', element: <Search /> },
          { path: 'comunidade', element: <Community /> },
          { path: 'comunidade/:postId', element: <PostDetails /> },
          { path: 'usuarios/:userId', element: <UserProfile /> },
          { path: 'filme/:tmdbId', element: <MediaDetails /> },
          { path: 'serie/:tmdbId', element: <MediaDetails /> },
          // volta do login com Google (fora do GuestOnly para não redirecionar antes de salvar o token)
          { path: 'auth/callback', element: <AuthCallback /> },
          {
            element: <GuestOnly />,
            children: [
              { path: 'entrar', element: <Login /> },
              { path: 'cadastrar', element: <Register /> },
            ],
          },
          {
            element: <RequireAuth />,
            children: [
              { path: 'biblioteca', element: <Library /> },
              { path: 'listas', element: <Lists /> },
              { path: 'listas/:id', element: <ListDetails /> },
              { path: 'perfil', element: <Profile /> },
              { path: 'mensagens', element: <Messages /> },
              { path: 'mensagens/:userId', element: <Messages /> },
            ],
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
