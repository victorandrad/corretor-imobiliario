# Site Corretor Imobiliário — Nayton Palma

Projeto de site para corretor independente de Salto/SP. Duas variações de design lado a lado num design canvas.

## Estrutura

```
index.html              → design canvas com 2 variants (A e B)
design-canvas.jsx       → starter component (canvas pan/zoom, artboards)
a/                      → Variant A · "Casa Aberta" — editorial, calorosa
  legacy/index.html     → entry estático antigo com intro de logo + Lenis smooth scroll
  legacy/styles.css     → CSS principal antigo
  legacy/home.jsx       → Home, Nav, Icon, PropCard, ContactFoot e dados antigos
  legacy/app.jsx        → Search, Details e App shell antigos
  public/logo-np.png    → logo dourado NP usado pela versão Next.js atual
b/                      → Variant B · "Páginas" — boutique, terracota
  (mesma estrutura)
```

A é a variação principal e mais polida. B existe para comparação visual.

## Conceito · Variant A (Casa Aberta)

Cara de **boutique imobiliária**, hospitalidade de luxo. Tipografia editorial (Cormorant Garamond serif + Instrument Sans + JetBrains Mono). Paleta: fundo branco/off-white sem cor de fundo dominante, ink escuro espresso, dourado `#C8A23A` reservado para acentos sutis (filetes, italics, citações), seções com cinza-pedra alternado.

### Tela de intro
Apresentação premium na entrada (sessionStorage para não repetir): fundo `#0B0906` com halos radiais dourados, logo NP, régua + monogram "N · P", nome, tagline, CRECI/cidade. ~4.6s.

### Header
Apenas o logo NP (44px altura) — sem nome, sem CRECI. Logo com hover sombra dourada.

### Smooth scroll
**Lenis** (`unpkg.com/lenis@1.1.13`) inicializado em `index.html`. Duração 1.2s, lerp 0.085, easing exponencial. Cliques no menu usam `__lenis.scrollTo(target, { duration: 1.6, easing: t => 1-(1-t)**4, offset: -nav })`.

Para âncoras cross-screen (clicar "Sobre" estando em "Imóveis"): troca pra home, espera 2 RAFs, retry com `requestAnimationFrame` até 30 frames procurando o elemento, então scrollTo. Nunca usar setTimeout fixo para isso.

### Hero
Coluna única, max-width 760px. **h1: "A casa certa, no bairro *certo*."** ("certo" em italic dourado).
Bloco de **serviços**: 01 Comprar / 02 Vender / 03 Alugar — sem menção a fiança ou avaliação gratuita.
Trust strip embaixo (CRECI / 12 anos / Salto e região).

### About
**h2: "Conectando pessoas a *imóveis certos*."** Texto popular sobre Nayton, 12 anos, atendimento pessoal.

### Cards de imóvel (boutique)
- Numeração discreta "01", "02" no canto superior esquerdo da imagem (mono, fundo translúcido + blur)
- Etiqueta "À VENDA" / "PARA ALUGAR" no canto inferior esquerdo
- Linha superior: bairro · filete dourado · tipo
- Título serif 26px
- Rodapé separado por filete fino: specs em mono compacto (esquerda) + preço serif (direita)
- Hover: imagem zoom 1.06 em 1.2s, card sobe 3px

### Mapa (Leaflet + OpenStreetMap)
- Sem chave de API, sem atribuição (`attributionControl: false`)
- Pins customizados com preço (`np-pin` + `np-pin-dot` + `np-pin-stem`)
- Popup com foto, título, preço, e 3 botões: Ver detalhes / Google Maps / Como chegar (URLs públicas do Google Maps)
- Mapa de busca: bounds nos pins filtrados
- Mapa de detalhes: pin único no `prop.coords`
- **Shift + Scroll** para zoom (não scroll normal — Lenis está ativo). Listener em fase de captura com `stopPropagation` para escapar do Lenis
- Coordenadas plausíveis em `home.jsx` para os 8 imóveis (campo `coords: [lat, lng]` + `address`)

### Operação (filtros)
3 opções: **Comprar / Alugar / Ambos** — tanto no quick search da home quanto no painel da página de Imóveis. "Ambos" mostra venda e aluguel juntos.

### Sem botão de favoritar
Removido em todos os contextos (cards e detalhes). Manter apenas botão de compartilhar em Detalhes (`navigator.share` com fallback para copiar URL).

### Ícones
**Font Awesome 6.5** (CDN no head). Componente `Icon({ name, size })` mapeia nomes lógicos → classes FA. Não usar SVGs custom para ícones.

### CTAs
`.btn-clay` e `.search-go` agora são **ink/espresso escuro** (`#1F1A12` → `#2A2520` hover) com texto creme. Dourado fica reservado para acentos.

## Convenções de código

- **`useState`/`useEffect`/`useRef`** já estão em escopo via `home.jsx`. `app.jsx` re-aliases como `useStateS`, `useEffectS`, `useMemoS`, `useRefS` para evitar colisão entre os arquivos Babel.
- **Globais cross-script:** componentes de `home.jsx` são expostos em `window.AIcon`, `window.ANav`, `window.APROPERTIES`, `window.ANEIGHBORHOODS`, `window.AfmtBRL`, etc. (prefixo `A` para variant A.)
- **Estilos:** `styles.css` em cada variant. Tokens CSS em `:root`. Nunca usar `const styles = {}` em escopo global.
- **Imagens:** placeholders Unsplash. Quando o usuário fornecer fotos reais, copiar para `a/images/` e referenciar.

## Tom e copy

- Português BR popular e fluido (não rebuscado, não floreado).
- "Imóvel" não "propriedade".
- Italics dourados para destacar 1-2 palavras chave por título (`<em>certo</em>`).
- Sem numeração em seções ("Em destaque" não "01 — Em destaque").
- Sem mention a fiança ou avaliação gratuita.

## O que NÃO fazer

- Não reintroduzir botão de favoritar
- Não voltar a usar SVGs custom para ícones (use Font Awesome)
- Não restaurar mapa SVG fake (usar Leaflet)
- Não numerar seções (sem "01 —")
- Não inventar dados/stats novos sem o Nayton confirmar
- Não usar emojis
- Não usar gradients agressivos como background
- Manter `attributionControl: false` nos mapas
- Não voltar para fundo creme dominante — manter branco com seções alternadas em cinza-pedra
