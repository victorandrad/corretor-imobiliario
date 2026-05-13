=== Casa Aberta ===

Contributors: casaaberta
Tags: real-estate, business, portfolio, custom-colors, custom-logo, custom-menu, featured-images, translation-ready
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.0.0
License: GNU General Public License v2 or later
License URI: http://www.gnu.org/licenses/gpl-2.0.html

Tema boutique para corretores de imóveis independentes.

== Descrição ==

Casa Aberta é um tema WordPress sofisticado, pensado para corretores que querem
um site que não pareça portal genérico. Tipografia serifada (Cormorant Garamond),
paleta clean com acento dourado, mapa interativo via Leaflet, splash de abertura
e botão flutuante de WhatsApp.

Recursos principais:

* Custom Post Type "Imóvel" com taxonomias Tipo / Bairro / Transação
* Painel administrativo nativo: lat/lng arrastáveis, busca via Nominatim
* Galeria com a biblioteca de mídia padrão do WordPress
* Customizer com toda a identidade (cores, contato, hero, intro on/off, FAB on/off)
* Mapa de busca (Leaflet + OpenStreetMap, sem API key)
* SEO: JSON-LD RealEstateListing automático em cada imóvel
* Splash de abertura com sessionStorage (mostra apenas na primeira visita)
* Botão flutuante WhatsApp configurável
* Smooth scroll via Lenis
* Pronto para tradução (text-domain: casa-aberta)

== Instalação ==

1. Faça upload da pasta `casa-aberta` para `/wp-content/themes/`
2. Em "Aparência > Temas", ative o tema "Casa Aberta"
3. Vá em "Personalizar > Casa Aberta" e preencha os campos
4. Adicione termos em "Imóveis > Bairros" e "Imóveis > Tipo"
5. Cadastre seus imóveis em "Imóveis > Adicionar novo"

== Customizer ==

* Identidade & contato — nome, CRECI, telefone, WhatsApp, endereço, mapa
* Home — Hero — eyebrow, título (com `<em>` para destaque dourado), lede, sobre
* Paleta — Ink (texto principal), Acento dourado, Fundos
* Comportamento — Splash on/off, FAB on/off, mensagem padrão do WhatsApp

== Frequently Asked Questions ==

= Preciso de plugin de campos custom (ACF)? =

Não. Todos os campos do imóvel são meta boxes nativos.

= Posso desativar o splash de abertura? =

Sim, em Personalizar > Casa Aberta > Comportamento.

= O mapa precisa de API key (Google Maps)? =

Não. O tema usa Leaflet + OpenStreetMap.

== Changelog ==

= 1.0.0 =
* Primeira versão.

== Licença ==

Casa Aberta é distribuído sob GPLv2 ou superior.

Recursos de terceiros utilizados:

* Leaflet — BSD 2-Clause License — https://leafletjs.com
* Lenis — MIT License — https://github.com/darkroomengineering/lenis
* Cormorant Garamond, Instrument Sans, JetBrains Mono — SIL OFL — https://fonts.google.com
* Font Awesome 6 Free — CC BY 4.0 / SIL OFL / MIT — https://fontawesome.com
* OpenStreetMap tiles — ODbL — https://www.openstreetmap.org/copyright
* Nominatim (geocoding) — ODbL — https://nominatim.org/release-docs/latest/api/Search/
