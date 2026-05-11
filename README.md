# Corretor Imobiliário — Nayton Palma

Site para corretor independente com painel administrativo, SEO server-rendered e deploy via Docker.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 15 (App Router) · TypeScript · CSS puro |
| Backend | Node.js · Express · PostgreSQL 16 |
| CDN | nginx (serve uploads) |
| Deploy | Docker Compose |

## Estrutura

```
├── frontend/          # Next.js 15 — SPA + páginas SEO
├── backend/           # Express API + upload de imagens
├── cdn/               # nginx para servir arquivos de upload
├── docker-compose.yml
└── .env               # variáveis de ambiente (criar a partir do exemplo abaixo)
```

## Rodando localmente

### Pré-requisitos

- Docker e Docker Compose instalados

### 1. Variáveis de ambiente

Crie um arquivo `.env` na raiz:

```env
DB_PASSWORD=sua_senha_aqui
ADMIN_PASSWORD=senha_do_admin
ADMIN_SECRET=chave_secreta_jwt
SITE_URL=https://naytonpalma.com.br
FRONTEND_URL=http://localhost:3000
```

### 2. Build e start

```bash
docker compose up --build
```

Serviços disponíveis:

| Serviço | URL |
|---|---|
| Site | http://localhost:3000 |
| Admin | http://localhost:3000/admin |
| Backend API | http://localhost:4000 |
| CDN (uploads) | http://localhost:8080 |

### 3. Rebuild apenas o frontend

```bash
docker compose build frontend && docker compose up -d frontend
```

## Admin

Acesse `/admin` e faça login com a `ADMIN_PASSWORD` definida no `.env`.

Funcionalidades:
- Cadastro e edição de imóveis com upload de fotos
- Seleção de localização via mapa (Nominatim/OpenStreetMap)
- Gerenciamento de bairros e configurações do site
- Foto do corretor e texto institucional

## SEO

- Metadados e Open Graph em todas as páginas
- JSON-LD `RealEstateListing` por imóvel
- Sitemap em `/sitemap.xml`
- `robots.txt` configurado
- Páginas de imóvel em `/imoveis/[id]` indexáveis pelo Google

## Variáveis de ambiente — referência completa

| Variável | Padrão | Descrição |
|---|---|---|
| `DB_PASSWORD` | `np_password` | Senha do PostgreSQL |
| `ADMIN_PASSWORD` | `admin123` | Senha do painel admin |
| `ADMIN_SECRET` | `np-salto-2024` | Chave JWT para sessões admin |
| `SITE_URL` | `https://naytonpalma.com.br` | URL pública do site (usada no sitemap e OG) |
| `FRONTEND_URL` | — | URL do frontend (para CORS no backend) |
