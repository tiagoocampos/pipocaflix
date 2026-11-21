# PipocaFlix (frontend)

App para salvar filmes e séries, organizar por status (quero assistir, assistindo, assistido, abandonado), favoritar, dar nota e comentar, e montar listas.

React 19 + Vite + Tailwind v4 + shadcn/ui. JavaScript + JSX, interface em português.

## Como rodar

```bash
cd frontend
npm install
cp .env.example .env   # preencha as variáveis abaixo
npm run dev
```

Para cadastro e login, o backend precisa estar no ar (em `backend-nest/`: `docker compose up -d` e `npm run start:dev`).

Outros comandos: `npm run lint`, `npm run build`, `npm run preview`.

## Variáveis do `.env`

| Variável | O que é |
|---|---|
| `VITE_API_URL` | Endereço da API do PipocaFlix. Em desenvolvimento: `http://localhost:3000`. |

O `.env` não vai para o Git; só o `.env.example`.

## Mapa de pastas (`src/`)

| Pasta / arquivo | O que tem |
|---|---|
| `main.jsx` | Ponto de entrada: liga o React na página. |
| `App.jsx` | Todas as rotas, o layout (cabeçalho + rodapé) e a proteção das páginas (`RequireAuth`, `GuestOnly`). |
| `index.css` | Cores e estilos globais (Tailwind). |
| `context/` | `AuthContext.jsx`: usuário logado, login, cadastro e logout. |
| `services/` | Conversa com as APIs. `api.js` (axios + token), `authService.js`, `tmdbService.js` (catálogo) `libraryService.js`, `listsService.js` e `statsService.js`. |
| `pages/` | Uma tela por arquivo, com a lógica dentro (estados no topo, `useEffect` que busca dados, funções de ação, JSX embaixo). |
| `components/` | Peças usadas em mais de uma tela (cabeçalho, card de filme, avisos...). |
| `components/ui/` | Componentes base do shadcn (botão, diálogo, etc.). Só os que são usados. |
| `utils/` | `helpers.js`: `cn()`, formatação de data/nota, mensagens de erro e constantes (status, regras da senha). |

## O que ainda falta no backend

| Hoje | Onde | Quando o backend tiver |
|---|---|---|
| Excluir conta (botão desativado) | `pages/Profile.jsx` | `DELETE /users/me` |

O frontend só conversa com a API do PipocaFlix; a chave do TMDB fica apenas no `.env` do backend. O token de login fica em `pipocaflix:token` (localStorage).
