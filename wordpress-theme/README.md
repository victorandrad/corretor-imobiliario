# Casa Aberta — tema WordPress

Tema boutique para corretores de imóveis independentes, com mapa, splash de abertura e botão flutuante de WhatsApp. Sem dependência de plugins (ACF, etc).

## Estrutura

```
wordpress-theme/
├── style.css              # header WP + CSS completo (boutique)
├── functions.php          # enqueue, theme support, helpers
├── header.php, footer.php # layout global
├── index.php              # fallback de arquivos
├── front-page.php         # home (hero, sobre, destaques, contato)
├── archive-imovel.php     # listagem com filtros + mapa
├── single-imovel.php      # detalhe do imóvel
├── search.php, searchform.php, 404.php
├── inc/
│   ├── cpt-imovel.php     # CPT imovel + taxonomias tipo_imovel/bairro/transacao
│   ├── meta-boxes.php     # campos custom (preço, área, lat/lng, galeria…)
│   ├── customizer.php     # painel Personalizar > Casa Aberta
│   └── template-tags.php  # casa_aberta_render_card(), intro, FAB, helpers
├── assets/js/
│   ├── theme.js           # intro, Lenis, Leaflet, carousel, filtros
│   └── admin.js           # mapa do meta-box + media picker
└── readme.txt             # readme padrão WP
```

## Instalação

1. Copie a pasta inteira para `wp-content/themes/casa-aberta/`
2. Em **Aparência → Temas**, ative o tema
3. Vá em **Aparência → Personalizar → Casa Aberta** e preencha os dados
4. Em **Imóveis → Bairros** e **Imóveis → Tipo**, adicione termos (ou use os criados automaticamente)
5. **Imóveis → Adicionar novo** para começar a cadastrar

> **Permalinks:** depois de ativar, vá em **Configurações → Links permanentes** e clique em "Salvar" pra registrar o slug `/imoveis/`.

## Dependências externas (CDN)

O tema carrega via CDN — não precisa de build:

- **Leaflet 1.9.4** — mapa (sem API key, usa OpenStreetMap)
- **Lenis 1.1.18** — smooth scroll
- **Font Awesome 6.5.1** — ícones
- **Google Fonts** — Cormorant Garamond, Instrument Sans, JetBrains Mono
- **Nominatim** — busca de endereço no admin (sem API key)

Para hospedar offline / self-hosted, baixe e ajuste `wp_enqueue_*` em [functions.php](functions.php) e [inc/meta-boxes.php](inc/meta-boxes.php).

## Customizer

- **Identidade & contato** — nome, CRECI, telefone, WhatsApp, endereço, mapa default
- **Home — Hero** — eyebrow, título (com `<em>` dourado), lede, sobre
- **Paleta** — ink, acento dourado, fundos
- **Comportamento** — splash on/off, FAB on/off, mensagem padrão WhatsApp

## CPT `imovel`

Slug do archive: `/imoveis/`. Permalink do item: `/imoveis/{slug}/`.

Meta fields (`_casa_aberta_*`):

| Key | Tipo | Descrição |
|---|---|---|
| `price` | float | Preço de venda |
| `rent` | float | Aluguel mensal |
| `area` | int | Área útil em m² |
| `bedrooms` / `bathrooms` / `parking` | int | Specs |
| `address` | string | Endereço textual |
| `code` | string | Código de referência |
| `lat` / `lng` | float | Coordenadas (Leaflet) |
| `map_label` | string | Texto do pin |
| `features` | textarea | Características (uma por linha) |
| `gallery_ids` | csv ids | Galeria (media library) |

Taxonomias: `tipo_imovel` (Casa, Apartamento…), `bairro`, `transacao` (Venda, Aluguel — pré-criados na ativação).

## TODO antes de empacotar pro marketplace

- [ ] Substituir `screenshot.png` (1200×900 ideal)
- [ ] Adicionar `languages/casa-aberta.pot` (rodar `wp i18n make-pot . languages/casa-aberta.pot`)
- [ ] Self-host das fonts e libs CDN (requisito de alguns marketplaces tipo Themeforest)
- [ ] Demo content (XML via `tools/export.php`)
- [ ] Validar com Theme Check plugin

## Diferenças vs. versão Next.js do mesmo repo

| Recurso | Next.js | WP theme |
|---|---|---|
| Conteúdo | API custom + JSON local | CPT + meta nativos |
| Admin | Painel /admin próprio | wp-admin nativo |
| SEO | JSON-LD per-page + sitemap | JSON-LD per-page; sitemap via WP/Rank Math/Yoast |
| Smooth scroll | Lenis (npm) | Lenis (CDN) |
| Mapa | Leaflet (npm) | Leaflet (CDN) |
| Build | Next standalone | Sem build — PHP puro |
