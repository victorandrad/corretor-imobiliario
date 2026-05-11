# Site Corretor Imobiliário — Nayton Palma

Site para corretor independente de Salto/SP. Stack: Next.js 15 App Router + Express + PostgreSQL + Docker Compose.

## Estrutura

```
frontend/                      → Next.js 15 (App Router, TypeScript)
  app/
    page.tsx                   → SPA root (renderiza <App />)
    layout.tsx                 → metadata global, fontes, JSON-LD RealEstateAgent
    globals.css                → todos os estilos do site
    imoveis/
      page.tsx                 → /imoveis — SPA + metadata CollectionPage
      [id]/page.tsx            → /imoveis/[id] — SPA + metadata RealEstateListing
      imovel.css               → estilos da página SEO de imóvel
    admin/
      page.tsx                 → /admin — painel administrativo
      admin.css                → estilos do admin
    api/
      auth/route.ts            → login admin (JWT)
      content/route.ts         → proxy para backend /api/content
      upload/route.ts          → proxy para backend /api/upload
    uploads/[...path]/route.ts → proxy runtime para CDN (evita bake de env em build)
    sitemap.ts                 → /sitemap.xml (home + todos os imóveis)
    robots.ts                  → /robots.txt
    manifest.ts                → /manifest.webmanifest
    opengraph-image.tsx        → OG image gerada via next/og
  components/
    App.tsx                    → AppProvider + AppShell (SPA root)
    layout/
      Nav.tsx                  → nav sticky com links <a href>, busca inline, mobile
      Intro.tsx                → splash screen premium (~6.5s, sessionStorage)
    property/
      PropCard.tsx             → card de imóvel (boutique)
      Search.tsx               → página de busca com filtros
      SearchMap.tsx            → mapa Leaflet para busca
      Details.tsx              → detalhe de imóvel (SPA)
      DetailMap.tsx            → mapa Leaflet para detalhe
    sections/
      Home.tsx                 → hero, destaques, sobre, mapa, contato
      ContactFoot.tsx          → rodapé de contato
    admin/
      AdminPanel.tsx           → painel de gestão de conteúdo
      AdminLogin.tsx           → tela de login
      LocationPicker.tsx       → seletor de localização via mapa + Nominatim
    ui/
      Icon.tsx                 → mapeia nomes lógicos → classes Font Awesome
  context/
    AppContext.tsx             → estado global: screen, activeProp, content, nav SPA
  data/
    site.ts                    → SITE constants + buildJsonLd()
    content.ts                 → DEFAULT_CONTENT, normalizeContent, CONTENT_STORAGE_KEY
    properties.ts              → dados demo de imóveis
    constants.ts               → TYPES, ROOMS
  lib/
    format.ts                  → fmtBRL, fmtBRLshort, normalize
    auth.ts                    → helpers JWT admin
  types/index.ts               → Property, Transaction, Screen, ManagedContent, etc.

backend/                       → Express + multer + pg
  index.js                     → API REST: /api/content (GET/POST), /api/upload (POST)
  db.js                        → pg.Pool + queries
  migrate.js                   → migrations automáticas na inicialização
  migrations/001_initial.sql   → schema PostgreSQL

cdn/
  nginx.conf                   → serve /uploads com cache longo

docker-compose.yml             → postgres + backend + cdn + frontend
legacy/                        → versão estática anterior (referência apenas)
```

## Navegação SPA

- Screen `home` → URL `/`
- Screen `search` → URL `/imoveis`
- Screen `details` → URL `/imoveis/${prop.id}`
- Navegação via `history.pushState` — sem hashes (`#`)
- `popstate` restaura screen a partir do pathname
- Links do nav são `<a href="...">` reais (acessíveis, ctrl+clique funciona)
- Âncoras in-page (Sobre, Bairros, Contato) usam `href="/#about"` etc.
- Intro pulada automaticamente em `/imoveis/` (usuário vindo do Google não espera splash)

## Conceito visual (Casa Aberta)

Boutique imobiliária. Tipografia: Cormorant Garamond (serif) + Instrument Sans + JetBrains Mono.

Paleta:
- Fundo branco/off-white; seções alternadas em cinza-pedra
- Ink espresso `#1F1A12` para texto principal
- Dourado `#C8A23A` reservado para acentos (filetes, italics, hover do logo)
- Sem gradients agressivos, sem fundo creme dominante

### Tela de intro
`sessionStorage` impede repetição. Fundo `#0B0906`, halos dourados, logo NP, régua "N · P", nome, tagline, CRECI. ~6.5s total. Não mostra em `/imoveis/[id]`.

### Nav
Logo NP (44px altura) sem nome/CRECI. Hover: sombra dourada. Links `<a>` com hrefs reais.

### Smooth scroll
Lenis (npm) inicializado no `AppContext`. Duração 1.2s, lerp 0.085, easing exponencial.
Cross-screen (ex: clicar "Sobre" estando em "Imóveis"): `setScreen('home')` → 2 RAFs → retry até 30 frames → `scrollTo`. Nunca `setTimeout` fixo.

### Cards de imóvel
- Numeração "01", "02" no canto superior esquerdo (mono, fundo translúcido + blur)
- Etiqueta "À VENDA" / "PARA ALUGAR" no canto inferior esquerdo
- Linha superior: bairro · filete dourado · tipo
- Título serif 26px
- Rodapé: specs mono (esquerda) + preço serif (direita)
- Hover: zoom 1.06 em 1.2s, card sobe 3px

### Mapa (Leaflet + OpenStreetMap)
- `attributionControl: false` — manter sempre
- Pins customizados: `.np-pin` + `.np-pin-dot` + `.np-pin-stem`
- Popup: foto, título, preço, botões Ver detalhes / Google Maps / Como chegar
- Shift+Scroll para zoom (Lenis está ativo; listener em fase de captura)
- Admin: LocationPicker com Nominatim (`/search?countrycodes=br`), sem API key
- `mapLabel` por imóvel para customizar o texto do pin

### Filtros de busca
3 modos: **Comprar / Alugar / Ambos**. Range de preço dinâmico baseado nos imóveis reais (arredondado para cima). Slider oculto no modo "Ambos".

## Admin (`/admin`)

Login com `ADMIN_PASSWORD` (JWT via `ADMIN_SECRET`).

Campos por imóvel:
- Código: gerado automaticamente (`im-${Date.now().toString(36)}-${random}`) — readonly
- Tipo, transação, bairro (select da lista de bairros cadastrados)
- Preço/aluguel com máscara BRL (`CurrencyField`)
- Características (`LinesField`): atualiza a cada keystroke; Enter cria nova linha
- Capa e galeria: upload direto (sem campo de URL)
- Localização: mapa interativo + busca por endereço (Nominatim) + `mapLabel` editável
- Contador de anúncios por bairro calculado automaticamente no `save()`

### Padrões de componentes controlados no Admin
- `CurrencyField`: estado local `text` + `lastNum.current` — evita que re-render do pai sobrescreva o valor formatado enquanto o usuário digita
- `LinesField`: estado local `raw` + `lastJoined.current` — mesma lógica para textarea de features
- `LocationPicker.onChange` usa `setDraft(prev => ...)` (functional update) para evitar closure stale em callbacks assíncronos do Nominatim

## SEO

- `generateMetadata` por página (`/imoveis` e `/imoveis/[id]`)
- JSON-LD: `RealEstateAgent` no layout global, `CollectionPage` em `/imoveis`, `RealEstateListing` em `/imoveis/[id]`
- Sitemap: `/` (weekly, 1.0) + `/imoveis` (daily, 0.9) + cada imóvel (weekly, 0.8)
- `robots.txt`: libera tudo exceto `/admin` e `/api/`
- OG image gerada via `next/og` em `/opengraph-image.tsx`
- Canonical URLs em todas as páginas
- Páginas de imóvel são `generateStaticParams` (SSG) com `revalidate: 60`

## Uploads e CDN

- Upload via `POST /api/upload` no backend (multer)
- Arquivos em volume Docker `uploads` compartilhado entre backend e cdn
- Frontend acessa via `/uploads/[...path]` → route handler runtime → proxy para `CDN_URL`
- **Não usar rewrites** no `next.config.ts` para CDN — variáveis de env são baked no build

## Variáveis de ambiente

| Variável | Default | Uso |
|---|---|---|
| `DB_PASSWORD` | `np_password` | PostgreSQL |
| `ADMIN_PASSWORD` | `admin123` | Login do admin |
| `ADMIN_SECRET` | `np-salto-2024` | Chave JWT |
| `SITE_URL` | `https://naytonpalma.com.br` | Sitemap, OG, JSON-LD |
| `BACKEND_URL` | `http://localhost:4000` | Frontend → backend (interno Docker) |
| `CDN_URL` | `http://localhost:4000` | Frontend → cdn (interno Docker) |
| `FRONTEND_URL` | — | CORS no backend |

## Tom e copy

- Português BR popular e fluido — não rebuscado, não floreado
- "Imóvel" não "propriedade"
- Italics dourados para 1-2 palavras chave por título (`<em>certo</em>`)
- Sem numeração em seções
- Sem menção a fiança ou avaliação gratuita
- Sem emojis

## O que NÃO fazer

- Não reintroduzir botão de favoritar
- Não usar SVGs custom para ícones (Font Awesome 6.5)
- Não usar mapa SVG fake (Leaflet)
- Não numerar seções (sem "01 —")
- Não inventar dados sem o Nayton confirmar
- Não usar gradients agressivos como background
- Não voltar para fundo creme dominante
- Não remover `attributionControl: false` dos mapas
- Não usar hashes na URL para navegação (`#search`, `#details/id`)
- Não usar rewrites no next.config.ts para URLs de CDN/backend
