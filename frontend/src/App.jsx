import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router-dom'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Loading } from '@/components/Loading'
import { MobileNav } from '@/components/MobileNav'
import { Toaster } from '@/components/ui/sonner'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Explore from '@/pages/Explore'
import Home from '@/pages/Home'
import Community from '@/pages/Community'
import Library from '@/pages/Library'
import AuthCallback from '@/pages/AuthCallback'
import ListDetails from '@/pages/ListDetails'
import Lists from '@/pages/Lists'
import Login from '@/pages/Login'
import MediaDetails from '@/pages/MediaDetails'
import NotFound from '@/pages/NotFound'
import PostDetails from '@/pages/PostDetails'
import Profile from '@/pages/Profile'
import Register from '@/pages/Register'
import RouteError from '@/pages/RouteError'
import Search from '@/pages/Search'
import UserProfile from '@/pages/UserProfile'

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
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="flex-1 pb-20 md:pb-0">
        <Outlet />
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
  if (!user) return <Navigate to="/entrar" replace state={{ from: location }} />
  return <Outlet />
}

// Páginas só para visitantes (login e cadastro). Quem já entrou volta para onde estava.
function GuestOnly() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />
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
