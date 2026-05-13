<?php
/**
 * Casa Aberta theme functions
 *
 * @package CasaAberta
 */

if ( ! defined( 'ABSPATH' ) ) exit;

define( 'CASA_ABERTA_VERSION', '1.0.0' );
define( 'CASA_ABERTA_DIR', get_template_directory() );
define( 'CASA_ABERTA_URI', get_template_directory_uri() );

/**
 * Asset version helper — usa filemtime no WP_DEBUG, senão CASA_ABERTA_VERSION.
 * Pro cache do browser nunca segurar versões antigas durante o desenvolvimento.
 */
function casa_aberta_asset_version( $relative_path ) {
	if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
		$file = CASA_ABERTA_DIR . '/' . ltrim( $relative_path, '/' );
		if ( file_exists( $file ) ) return (string) filemtime( $file );
	}
	return CASA_ABERTA_VERSION;
}

require_once CASA_ABERTA_DIR . '/inc/cpt-imovel.php';
require_once CASA_ABERTA_DIR . '/inc/meta-boxes.php';
require_once CASA_ABERTA_DIR . '/inc/customizer.php';
require_once CASA_ABERTA_DIR . '/inc/template-tags.php';
require_once CASA_ABERTA_DIR . '/inc/crop.php';
require_once CASA_ABERTA_DIR . '/inc/admin-style.php';

function casa_aberta_setup() {
	load_theme_textdomain( 'casa-aberta', CASA_ABERTA_DIR . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'custom-logo', array(
		'height'      => 64,
		'width'       => 176,
		'flex-height' => true,
		'flex-width'  => true,
	) );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'editor-styles' );

	add_image_size( 'casa-aberta-card', 800, 600, true );
	add_image_size( 'casa-aberta-cover', 1600, 900, true );

	register_nav_menus( array(
		'primary' => __( 'Menu principal', 'casa-aberta' ),
	) );
}
add_action( 'after_setup_theme', 'casa_aberta_setup' );

function casa_aberta_assets() {
	wp_enqueue_style(
		'casa-aberta-fonts',
		'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
		array(),
		null
	);

	wp_enqueue_style(
		'casa-aberta-fontawesome',
		'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
		array(),
		'6.5.1'
	);

	wp_enqueue_style(
		'casa-aberta-leaflet',
		'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
		array(),
		'1.9.4'
	);

	wp_enqueue_style(
		'casa-aberta-style',
		get_stylesheet_uri(),
		array( 'casa-aberta-fonts', 'casa-aberta-fontawesome', 'casa-aberta-leaflet' ),
		casa_aberta_asset_version( 'style.css' )
	);

	wp_add_inline_style( 'casa-aberta-style', casa_aberta_inline_palette() );

	// IMPORTANTE: lenis carrega ANTES do leaflet.
	// O bundle minificado do lenis declara `var L` no top-level, que vaza pro
	// window e sobrescreve o `L` do Leaflet se o leaflet vier antes. Carregando
	// nesta ordem, o leaflet roda depois e seu `L` global prevalece.
	wp_enqueue_script(
		'casa-aberta-lenis',
		'https://unpkg.com/lenis@1.1.18/dist/lenis.min.js',
		array(),
		'1.1.18',
		true
	);

	wp_enqueue_script(
		'casa-aberta-leaflet',
		'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
		array( 'casa-aberta-lenis' ),
		'1.9.4',
		true
	);

	wp_enqueue_script(
		'casa-aberta-theme',
		CASA_ABERTA_URI . '/assets/js/theme.js',
		array( 'casa-aberta-leaflet', 'casa-aberta-lenis' ),
		casa_aberta_asset_version( 'assets/js/theme.js' ),
		true
	);

	wp_localize_script( 'casa-aberta-theme', 'CasaAberta', array(
		'ajaxUrl'           => admin_url( 'admin-ajax.php' ),
		'restUrl'           => esc_url_raw( rest_url() ),
		'home'              => esc_url_raw( home_url( '/' ) ),
		'archiveUrl'        => esc_url_raw( get_post_type_archive_link( 'imovel' ) ),
		'whatsappNumber'    => casa_aberta_opt( 'whatsapp_number' ),
		'enableIntro'       => (bool) casa_aberta_opt( 'enable_intro' ),
		'enableFab'         => (bool) casa_aberta_opt( 'enable_wapp_fab' ),
		'isCustomizePreview'=> is_customize_preview(),
		'mapDefault'        => array(
			'lat'  => (float) casa_aberta_opt( 'map_lat' ),
			'lng'  => (float) casa_aberta_opt( 'map_lng' ),
			'zoom' => 13,
		),
		'i18n'              => array(
			'viewDetails'   => __( 'Ver detalhes', 'casa-aberta' ),
			'googleMaps'    => __( 'Google Maps', 'casa-aberta' ),
			'directions'    => __( 'Como chegar', 'casa-aberta' ),
			'noResults'     => __( 'Nenhum imóvel encontrado.', 'casa-aberta' ),
		),
	) );

	if ( is_singular() ) {
		wp_enqueue_script( 'comment-reply' );
	}
}
add_action( 'wp_enqueue_scripts', 'casa_aberta_assets' );

function casa_aberta_inline_palette() {
	$ink  = casa_aberta_opt( 'color_ink' );
	$clay = casa_aberta_opt( 'color_clay' );
	$paper = casa_aberta_opt( 'color_paper' );
	$paper2 = casa_aberta_opt( 'color_paper_2' );
	return sprintf(
		':root{--paper:%s;--paper-2:%s;--ink:%s;--clay:%s;--font-serif:"Cormorant Garamond";--font-sans:"Instrument Sans";--font-mono:"JetBrains Mono";}',
		esc_html( $paper ),
		esc_html( $paper2 ),
		esc_html( $ink ),
		esc_html( $clay )
	);
}

/**
 * Body class helpers.
 */
function casa_aberta_body_classes( $classes ) {
	if ( is_singular( 'imovel' ) ) {
		$classes[] = 'is-imovel-single';
	}
	if ( is_post_type_archive( 'imovel' ) || is_tax( array( 'tipo_imovel', 'bairro', 'transacao' ) ) ) {
		$classes[] = 'is-imovel-archive';
	}
	if ( casa_aberta_opt( 'enable_intro' ) && is_front_page() ) {
		$classes[] = 'has-intro';
	}
	return $classes;
}
add_filter( 'body_class', 'casa_aberta_body_classes' );

/**
 * Helper to read theme mod with a default.
 */
function casa_aberta_opt( $key ) {
	$defaults = array(
		'agent_name'       => 'Casa Aberta Imóveis',
		'agent_title'      => '',
		'agent_photo'      => '',
		'creci'            => 'CRECI 000.000-X',
		'city'             => 'Salto',
		'state'            => 'SP',
		'region'           => 'Salto e região',
		'phone_display'    => '(11) 9 0000-0000',
		'whatsapp_number'  => '5511900000000',
		'email'            => 'contato@casaaberta.com.br',
		'address_line'     => 'Rua exemplo, 100',
		'district'         => 'Centro',
		'postal_code'      => '00000-000',
		'map_lat'          => '-23.2003',
		'map_lng'          => '-47.2935',
		'office_hours'     => 'Segunda a sábado · 8h às 20h',
		'enable_intro'        => 1,
		'intro_marker'        => 'EST · CASA ABERTA',
		'intro_tagline_em'    => 'Corretagem residencial',
		'intro_tagline_after' => 'em Salto e região',
		'intro_show_foot'     => 1,
		'enable_wapp_fab'  => 1,
		'wapp_fab_message' => 'Olá! Vi seu site e gostaria de conversar sobre imóveis.',
		'color_ink'        => '#14140F',
		'color_clay'       => '#C8A23A',
		'color_paper'      => '#FFFFFF',
		'color_paper_2'    => '#F5F4F1',
		'hero_eyebrow_left'  => 'Corretor independente',
		'hero_eyebrow_right' => 'CRECI 000.000-F',
		'hero_title_top'     => 'Imóveis para',
		'hero_title_bottom'  => 'morar',
		'hero_title_em'      => 'certo',
		'hero_lede'          => 'Curadoria pessoal de imóveis residenciais. Atendimento direto do corretor — do primeiro café à entrega das chaves.',
		'hero_cta_primary'   => 'Ver imóveis',
		'hero_cta_secondary' => 'Conversar pelo WhatsApp',
		'stat_1_value'       => '+120',
		'stat_1_label'       => 'Imóveis vendidos',
		'stat_2_value'       => '~24h',
		'stat_2_label'       => 'Tempo médio de resposta',
		'stat_3_value'       => '13 anos',
		'stat_3_label'       => 'Atendimento na região',
		'about_kicker'       => 'Atendimento',
		'about_title'        => "Conectando pessoas\na",
		'about_title_em'     => 'imóveis certos',
		'about_body'         => "Atendimento pessoal e independente: do primeiro contato à entrega das chaves. Sem intermediários, sem equipe terceirizada.\n\nConheço cada bairro da cidade. Atendo poucos clientes por vez para dar atenção de verdade a cada um, com calma, transparência e sem pressão.",
		'about_photo_tag'    => 'No escritório · Centro',
		'about_dl_1_dt'      => 'CRECI',
		'about_dl_1_dd'      => '',
		'about_dl_2_dt'      => 'Atende',
		'about_dl_2_dd'      => '',
		'about_dl_3_dt'      => 'Fala',
		'about_dl_3_dd'      => 'Português',
		'about_dl_4_dt'      => 'Especialidade',
		'about_dl_4_dd'      => 'Residencial e chácaras',
		'testi_1_quote'      => '',
		'testi_1_name'       => '',
		'testi_1_role'       => '',
		'testi_2_quote'      => '',
		'testi_2_name'       => '',
		'testi_2_role'       => '',
		'testi_3_quote'      => '',
		'testi_3_name'       => '',
		'testi_3_role'       => '',
	);
	$default = isset( $defaults[ $key ] ) ? $defaults[ $key ] : '';
	return get_theme_mod( "casa_aberta_{$key}", $default );
}

/**
 * Build WhatsApp deep link.
 */
function casa_aberta_whatsapp_url( $message = '' ) {
	$num = preg_replace( '/\D/', '', casa_aberta_opt( 'whatsapp_number' ) );
	if ( empty( $num ) ) return '#';
	$msg = $message ?: casa_aberta_opt( 'wapp_fab_message' );
	return 'https://wa.me/' . $num . '?text=' . rawurlencode( $msg );
}

/**
 * Format currency BRL.
 */
function casa_aberta_fmt_brl( $value ) {
	$value = (float) $value;
	return 'R$ ' . number_format( $value, 0, ',', '.' );
}

/**
 * Format currency BRL short (e.g. "R$ 1,2M" / "R$ 320k").
 */
function casa_aberta_fmt_brl_short( $value ) {
	$value = (float) $value;
	if ( $value >= 1000000 ) {
		return 'R$ ' . rtrim( rtrim( number_format( $value / 1000000, 1, ',', '.' ), '0' ), ',' ) . 'M';
	}
	if ( $value >= 1000 ) {
		return 'R$ ' . number_format( $value / 1000, 0, ',', '.' ) . 'k';
	}
	return casa_aberta_fmt_brl( $value );
}

/**
 * Filter excerpt length.
 */
function casa_aberta_excerpt_length( $length ) {
	return 28;
}
add_filter( 'excerpt_length', 'casa_aberta_excerpt_length' );

function casa_aberta_excerpt_more( $more ) {
	return '…';
}
add_filter( 'excerpt_more', 'casa_aberta_excerpt_more' );

/**
 * Limpa o "+ Novo" do admin bar: mantém só "Imóvel" e adiciona "Bairro".
 * Click direto em "+ Novo" vai pro cadastro de Imóvel.
 */
function casa_aberta_admin_bar_cleanup( $wp_admin_bar ) {
	// Remove os defaults.
	$wp_admin_bar->remove_node( 'new-post' );
	$wp_admin_bar->remove_node( 'new-page' );
	$wp_admin_bar->remove_node( 'new-media' );
	$wp_admin_bar->remove_node( 'new-user' );
	$wp_admin_bar->remove_node( 'new-link' );

	// Faz o "+ Novo" apontar diretamente pra novo imóvel.
	if ( current_user_can( 'edit_posts' ) ) {
		$wp_admin_bar->add_node( array(
			'id'   => 'new-content',
			'href' => admin_url( 'post-new.php?post_type=imovel' ),
		) );
	}

	// Adiciona "+ Novo > Bairro".
	if ( current_user_can( 'manage_categories' ) ) {
		$wp_admin_bar->add_node( array(
			'parent' => 'new-content',
			'id'     => 'new-bairro',
			'title'  => __( 'Bairro', 'casa-aberta' ),
			'href'   => admin_url( 'edit-tags.php?taxonomy=bairro&post_type=imovel' ),
		) );
	}
}
add_action( 'admin_bar_menu', 'casa_aberta_admin_bar_cleanup', 999 );

/**
 * Esconde menus desnecessários da sidebar do admin pra focar no que importa.
 * Move Bairros pra menu separado (top-level) em vez de submenu de Imóveis.
 * Aplica pra todos os usuários — corretor também ganha admin limpa.
 */
function casa_aberta_clean_admin_menu() {
	remove_menu_page( 'edit.php' );                  // Posts
	remove_menu_page( 'edit-comments.php' );         // Comentários
	remove_menu_page( 'edit.php?post_type=page' );   // Páginas

	// Remove Bairros, Tipos e Transações do submenu de Imóveis (remontamos top-level).
	remove_submenu_page( 'edit.php?post_type=imovel', 'edit-tags.php?taxonomy=bairro&amp;post_type=imovel' );
	remove_submenu_page( 'edit.php?post_type=imovel', 'edit-tags.php?taxonomy=tipo_imovel&amp;post_type=imovel' );
	remove_submenu_page( 'edit.php?post_type=imovel', 'edit-tags.php?taxonomy=transacao&amp;post_type=imovel' );

	// Não-admin (corretor): esconde Aparência, Perfil e Ferramentas.
	// Personalizar continua acessível pelo menu top-level próprio.
	if ( ! current_user_can( 'manage_options' ) ) {
		remove_menu_page( 'themes.php' );    // Aparência (Temas, Widgets, Menus, Customize)
		remove_menu_page( 'profile.php' );   // Perfil próprio
		remove_menu_page( 'tools.php' );     // Ferramentas
	}
}
add_action( 'admin_menu', 'casa_aberta_clean_admin_menu', 999 );

/**
 * Tira os atalhos pro perfil do admin bar (Olá, X · Editar perfil) pro corretor.
 */
function casa_aberta_admin_bar_remove_profile( $wp_admin_bar ) {
	if ( current_user_can( 'manage_options' ) ) return;
	$wp_admin_bar->remove_node( 'edit-profile' );
	$wp_admin_bar->remove_node( 'user-info' );
}
add_action( 'admin_bar_menu', 'casa_aberta_admin_bar_remove_profile', 999 );

/**
 * Registra a role "Corretor": pode gerenciar imóveis, bairros, tipos,
 * transações, mídia e personalizar o site. NÃO pode gerenciar plugins,
 * temas, usuários, atualizações ou núcleo do WP.
 */
function casa_aberta_register_corretor_role() {
	$caps = array(
		'read'                      => true,
		'upload_files'              => true,
		// Imóvel CPT (usa cap type "post" por default).
		'edit_posts'                => true,
		'edit_published_posts'      => true,
		'edit_others_posts'         => true,
		'publish_posts'             => true,
		'delete_posts'              => true,
		'delete_published_posts'    => true,
		'delete_others_posts'       => true,
		// Taxonomias (bairro, tipo_imovel, transacao).
		'manage_categories'         => true,
		'edit_categories'           => true,
		'delete_categories'         => true,
		'assign_categories'         => true,
		// Personalizar (Customizer) — também concede `customize` via map_meta_cap.
		'edit_theme_options'        => true,
		// EXPLICITAMENTE NÃO concedidas:
		//   - edit_pages e família (corretor não gerencia páginas)
		//   - manage_options, install_plugins, activate_plugins, delete_plugins
		//   - switch_themes, install_themes, delete_themes, edit_themes
		//   - update_core, update_plugins, update_themes
		//   - create_users, edit_users, delete_users, promote_users
		//   - export, import
	);
	$role = get_role( 'corretor' );
	if ( ! $role ) {
		add_role( 'corretor', __( 'Corretor', 'casa-aberta' ), $caps );
		return;
	}
	// Role já existe: remove caps que não estão na lista atual (cleanup de versões anteriores).
	$page_caps = array(
		'edit_pages', 'edit_published_pages', 'edit_others_pages',
		'publish_pages', 'delete_pages', 'delete_published_pages',
	);
	foreach ( $page_caps as $cap ) {
		if ( $role->has_cap( $cap ) ) $role->remove_cap( $cap );
	}
}
add_action( 'init', 'casa_aberta_register_corretor_role' );

/**
 * Adiciona "Personalizar" como menu top-level apontando direto pro Customizer.
 */
function casa_aberta_customize_top_menu() {
	if ( ! current_user_can( 'customize' ) ) return;
	$return = urlencode( admin_url() );
	add_menu_page(
		__( 'Personalizar', 'casa-aberta' ),
		__( 'Personalizar', 'casa-aberta' ),
		'customize',
		'customize.php?return=' . $return,
		'',
		'dashicons-admin-customizer',
		9  // logo abaixo das taxonomias (6, 7, 8)
	);
}
add_action( 'admin_menu', 'casa_aberta_customize_top_menu' );

/**
 * Promove as taxonomias do CPT imovel pra menus top-level.
 */
function casa_aberta_taxonomy_top_menus() {
	$taxes = array(
		array( 'bairro',      __( 'Bairros', 'casa-aberta' ),     'dashicons-location-alt', 6 ),
		array( 'tipo_imovel', __( 'Tipos', 'casa-aberta' ),       'dashicons-tag',          7 ),
		array( 'transacao',   __( 'Transações', 'casa-aberta' ),  'dashicons-money-alt',    8 ),
	);
	foreach ( $taxes as $t ) {
		add_menu_page(
			$t[1],
			$t[1],
			'manage_categories',
			'edit-tags.php?taxonomy=' . $t[0] . '&post_type=imovel',
			'',
			$t[2],
			$t[3]
		);
	}
}
add_action( 'admin_menu', 'casa_aberta_taxonomy_top_menus' );

/**
 * Corrige o highlight do menu pras taxonomias que viraram top-level.
 */
function casa_aberta_taxonomy_menu_highlight( $parent_file ) {
	$screen = get_current_screen();
	if ( ! $screen || empty( $screen->taxonomy ) ) return $parent_file;

	if ( in_array( $screen->taxonomy, array( 'bairro', 'tipo_imovel', 'transacao' ), true ) ) {
		return 'edit-tags.php?taxonomy=' . $screen->taxonomy . '&post_type=imovel';
	}
	return $parent_file;
}
add_filter( 'parent_file',  'casa_aberta_taxonomy_menu_highlight' );
add_filter( 'submenu_file', 'casa_aberta_taxonomy_menu_highlight' );

/**
 * ─────────────────────────────────────────────────────────────────────────
 *  Admin URL hardening — esconde /wp-login.php atrás de um slug custom.
 *
 *  - Acesso direto a /wp-login.php → 404
 *  - Login fica em /<slug>/ (default: "painel")
 *  - Todas as URLs internas do WP (login_url, logout_url, redirects) usam o slug
 *  - Pra mudar: define CASA_ABERTA_LOGIN_SLUG via wp-config.php OU edite aqui
 *  - Após editar, vá em Configurações → Links permanentes → Salvar (rebuild rewrites)
 * ─────────────────────────────────────────────────────────────────────────
 */
if ( ! defined( 'CASA_ABERTA_LOGIN_SLUG' ) ) {
	define( 'CASA_ABERTA_LOGIN_SLUG', 'painel' );
}

function casa_aberta_login_path() {
	return '/' . trim( CASA_ABERTA_LOGIN_SLUG, '/' );
}

/**
 * Intercepta requests:
 *  - /<slug>/ → carrega wp-login.php (preservando query string)
 *  - /wp-login.php direto → 404
 *  - /admin, /login, /dashboard (atalhos canônicos do WP) → 404
 */
function casa_aberta_handle_login_url() {
	if ( empty( $_SERVER['REQUEST_URI'] ) ) return;
	$uri  = wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH );
	$slug = casa_aberta_login_path();

	// /<slug> ou /<slug>/ → wp-login.php
	if ( $uri === $slug || $uri === $slug . '/' ) {
		if ( ! defined( 'CASA_ABERTA_LOGIN_REWRITTEN' ) ) {
			define( 'CASA_ABERTA_LOGIN_REWRITTEN', true );
		}
		require_once ABSPATH . 'wp-login.php';
		exit;
	}

	// 404 nos atalhos canônicos do WP: /admin, /login, /dashboard (e variantes com barra).
	$blocked = array( '/admin', '/admin/', '/login', '/login/', '/dashboard', '/dashboard/' );
	if ( in_array( $uri, $blocked, true ) ) {
		status_header( 404 );
		nocache_headers();
		include get_404_template();
		exit;
	}

	// Bloqueia acesso direto a /wp-login.php
	if ( ! defined( 'CASA_ABERTA_LOGIN_REWRITTEN' )
		&& false !== strpos( wp_unslash( $_SERVER['REQUEST_URI'] ), 'wp-login.php' ) ) {
		status_header( 404 );
		nocache_headers();
		include get_404_template();
		exit;
	}
}
add_action( 'init', 'casa_aberta_handle_login_url', 1 );

/**
 * Desabilita o redirect canônico do WP para os atalhos /admin, /login, /dashboard.
 * Sem isso, o WP intercepta antes do nosso init handler em alguns casos.
 */
function casa_aberta_block_canonical_admin_redirects( $redirect_url, $requested_url ) {
	$path = wp_parse_url( $requested_url, PHP_URL_PATH );
	$blocked = array( '/admin', '/admin/', '/login', '/login/', '/dashboard', '/dashboard/' );
	if ( in_array( $path, $blocked, true ) ) return false; // false cancela o redirect
	return $redirect_url;
}
add_filter( 'redirect_canonical', 'casa_aberta_block_canonical_admin_redirects', 10, 2 );

/**
 * Troca wp-login.php pelo slug em todas as URLs geradas pelo WP.
 */
function casa_aberta_filter_login_urls( $url ) {
	if ( false === strpos( $url, '/wp-login.php' ) ) return $url;
	return str_replace( '/wp-login.php', casa_aberta_login_path(), $url );
}
add_filter( 'site_url',         'casa_aberta_filter_login_urls' );
add_filter( 'network_site_url', 'casa_aberta_filter_login_urls' );
add_filter( 'wp_redirect',      'casa_aberta_filter_login_urls' );
add_filter( 'login_url',        'casa_aberta_filter_login_urls' );
add_filter( 'logout_url',       'casa_aberta_filter_login_urls' );
add_filter( 'lostpassword_url', 'casa_aberta_filter_login_urls' );
add_filter( 'register_url',     'casa_aberta_filter_login_urls' );

/**
 * No archive /imoveis/, ignoramos filtros de taxonomia na main query.
 *
 * Motivo: o archive-imovel.php constrói um WP_Query próprio com base nos
 * GET params. Se a main query também tentar filtrar (ex: ?tipo[]= vazio
 * passado pelo formulário da home), WP devolve 404 quando o termo é vazio
 * ou inexistente. Limpar a main query evita esse 404 falso.
 */
function casa_aberta_imovel_archive_clear_main_query( $query ) {
	if ( is_admin() || ! $query->is_main_query() ) return;
	if ( ! $query->is_post_type_archive( 'imovel' ) ) return;
	foreach ( array( 'tipo', 'tipo_imovel', 'bairro', 'transacao' ) as $key ) {
		$query->set( $key, '' );
	}
	$query->set( 'tax_query', array() );
}
add_action( 'pre_get_posts', 'casa_aberta_imovel_archive_clear_main_query' );

/**
 * Favicon SVG dinâmico — mesma estilo do React (NP dourado em quadrado preto)
 * mas usa as iniciais do agent_name + cor clay do Customizer.
 * Se o usuário setou um Site Icon próprio, respeita esse e não emite o nosso.
 */
function casa_aberta_favicon_svg() {
	$bg = '#0B0906';
	$fg = casa_aberta_opt( 'color_clay' ) ?: '#C8A23A';
	// Extrai 2 primeiras iniciais do agent_name.
	$initials_raw = function_exists( 'casa_aberta_initials' )
		? casa_aberta_initials( casa_aberta_opt( 'agent_name' ) )
		: 'NP';
	$initials = preg_replace( '/[^A-ZÀ-Ÿ]/u', '', mb_strtoupper( $initials_raw ) );
	$initials = mb_substr( $initials, 0, 2 );
	if ( empty( $initials ) ) $initials = 'NP';

	return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
		. '<rect width="32" height="32" rx="5" fill="' . esc_attr( $bg ) . '"/>'
		. '<text x="16" y="22" font-family="Georgia,serif" font-size="15" font-weight="500" fill="' . esc_attr( $fg ) . '" text-anchor="middle">' . esc_html( $initials ) . '</text>'
		. '</svg>';
}

function casa_aberta_favicon_head() {
	if ( has_site_icon() ) return; // usuário setou via Customizer > Identidade > Ícone do site
	$svg = casa_aberta_favicon_svg();
	$b64 = base64_encode( $svg );
	echo '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' . esc_attr( $b64 ) . '" />' . "\n";
	// Fallback estático (legacy/social previews).
	echo '<link rel="alternate icon" href="' . esc_url( CASA_ABERTA_URI . '/assets/img/favicon.svg' ) . '" />' . "\n";
}
add_action( 'wp_head',     'casa_aberta_favicon_head' );
add_action( 'login_head',  'casa_aberta_favicon_head' );
add_action( 'admin_head',  'casa_aberta_favicon_head' );

/**
 * Add rel="noopener noreferrer" to external links (basic).
 */
function casa_aberta_target_blank( $content ) {
	return preg_replace_callback(
		'/<a ([^>]*?)target="_blank"([^>]*?)>/i',
		function ( $m ) {
			$attrs = $m[1] . $m[2];
			if ( false !== strpos( $attrs, 'rel=' ) ) return $m[0];
			return '<a ' . $m[1] . 'target="_blank" rel="noopener noreferrer"' . $m[2] . '>';
		},
		$content
	);
}
add_filter( 'the_content', 'casa_aberta_target_blank' );
