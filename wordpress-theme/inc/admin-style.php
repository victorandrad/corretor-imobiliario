<?php
/**
 * Personalização do wp-admin: login, dashboard, cores, rodapé.
 *
 * @package CasaAberta
 */

if ( ! defined( 'ABSPATH' ) ) exit;

/**
 * Login screen: substitui logo do WP pelo logo do site + paleta da marca.
 */
function casa_aberta_login_enqueue() {
	$logo_id  = get_theme_mod( 'custom_logo' );
	$logo_url = $logo_id ? wp_get_attachment_image_url( $logo_id, 'full' ) : '';
	$ink      = casa_aberta_opt( 'color_ink' );
	$clay     = casa_aberta_opt( 'color_clay' );
	$paper    = casa_aberta_opt( 'color_paper' );

	$logo_css = $logo_url
		? "background-image: url('" . esc_url( $logo_url ) . "'); background-size: contain; width: 220px; height: 80px;"
		: 'display: none;';
	?>
	<style id="casa-aberta-login">
		body.login {
			background: <?php echo esc_html( $paper ); ?>;
			font-family: -apple-system, 'Instrument Sans', system-ui, sans-serif;
		}
		.login h1 a {
			<?php echo $logo_css; ?>
			margin-bottom: 18px;
			pointer-events: none;
		}
		.login form {
			border: 1px solid #DBD4BF;
			border-radius: 6px;
			box-shadow: 0 14px 40px -22px rgba(60,40,20,0.22);
			padding: 28px 24px;
		}
		.login label {
			color: <?php echo esc_html( $ink ); ?>;
			font-size: 13px;
			letter-spacing: 0.02em;
		}
		.login input[type="text"],
		.login input[type="password"] {
			border-radius: 4px;
			border-color: #C7BEA3;
			font-size: 15px;
		}
		.login input[type="text"]:focus,
		.login input[type="password"]:focus {
			border-color: <?php echo esc_html( $clay ); ?>;
			box-shadow: 0 0 0 2px <?php echo esc_html( $clay ); ?>22;
		}
		.wp-core-ui .button-primary {
			background: <?php echo esc_html( $ink ); ?> !important;
			border-color: <?php echo esc_html( $ink ); ?> !important;
			color: #fff !important;
			border-radius: 999px !important;
			padding: 4px 18px !important;
			font-weight: 500;
			letter-spacing: 0.03em;
			box-shadow: none !important;
			text-shadow: none !important;
		}
		.wp-core-ui .button-primary:hover {
			background: <?php echo esc_html( $clay ); ?> !important;
			border-color: <?php echo esc_html( $clay ); ?> !important;
			color: <?php echo esc_html( $ink ); ?> !important;
		}
		.login #nav, .login #backtoblog {
			text-align: center;
			font-size: 13px;
		}
		.login #nav a, .login #backtoblog a {
			color: <?php echo esc_html( $ink ); ?>;
			opacity: 0.7;
		}
		.login #nav a:hover, .login #backtoblog a:hover {
			color: <?php echo esc_html( $clay ); ?>;
			opacity: 1;
		}
		.login .privacy-policy-page-link { display: none; }
	</style>
	<?php
}
add_action( 'login_enqueue_scripts', 'casa_aberta_login_enqueue' );

function casa_aberta_login_logo_url() {
	return home_url( '/' );
}
add_filter( 'login_headerurl', 'casa_aberta_login_logo_url' );

function casa_aberta_login_logo_title() {
	return get_bloginfo( 'name' );
}
add_filter( 'login_headertext', 'casa_aberta_login_logo_title' );

/**
 * Admin CSS — acentos sutis com paleta da marca.
 */
function casa_aberta_admin_enqueue() {
	$ink  = casa_aberta_opt( 'color_ink' );
	$clay = casa_aberta_opt( 'color_clay' );
	?>
	<style id="casa-aberta-admin">
		/* Botões primários — preto fosco + dourado no hover */
		.wp-core-ui .button-primary {
			background: <?php echo esc_html( $ink ); ?>;
			border-color: <?php echo esc_html( $ink ); ?>;
			text-shadow: none;
			box-shadow: none;
		}
		.wp-core-ui .button-primary:hover,
		.wp-core-ui .button-primary:focus {
			background: <?php echo esc_html( $clay ); ?>;
			border-color: <?php echo esc_html( $clay ); ?>;
			color: <?php echo esc_html( $ink ); ?>;
		}

		/* Link de acento (sublinhado dourado) */
		#wpbody a:not(.button):not(.button-primary):not(.row-title):hover,
		.wrap a:not(.button):not(.button-primary):not(.row-title):hover {
			color: <?php echo esc_html( $clay ); ?>;
		}

		/* Admin bar — toque dourado no hover */
		#wpadminbar .ab-item:hover,
		#wpadminbar .ab-item:focus,
		#wpadminbar > #wp-toolbar a:hover {
			color: <?php echo esc_html( $clay ); ?> !important;
		}

		/* Marca de "current menu" — pontinho dourado */
		#adminmenu li.current a.menu-top,
		#adminmenu li.wp-has-current-submenu a.wp-has-current-submenu {
			background: <?php echo esc_html( $ink ); ?>;
		}
		#adminmenu li.current a.menu-top .wp-menu-name,
		#adminmenu li.wp-has-current-submenu a.wp-has-current-submenu .wp-menu-name {
			color: <?php echo esc_html( $clay ); ?>;
		}

		/* Notice "Sua atenção..." (aviso amarelo) */
		.notice-warning {
			border-left-color: <?php echo esc_html( $clay ); ?>;
		}

		/* Dashboard "At a Glance" — esconde número de comentários (não usamos) */
		#dashboard_right_now li.comment-count { display: none; }
	</style>
	<?php
}
add_action( 'admin_print_styles', 'casa_aberta_admin_enqueue' );

/**
 * Footer do admin: branding sutil.
 */
function casa_aberta_admin_footer() {
	$site = casa_aberta_opt( 'agent_name' );
	echo '<span style="font-family:var(--font-serif),Georgia,serif;font-style:italic;">' .
		esc_html( $site ) . '</span> · <span style="color:#999;">' .
		esc_html__( 'Powered by Casa Aberta', 'casa-aberta' ) . '</span>';
}
add_filter( 'admin_footer_text', 'casa_aberta_admin_footer' );

function casa_aberta_admin_version_text() {
	return ''; // remove versão do WP no rodapé.
}
add_filter( 'update_footer', 'casa_aberta_admin_version_text', 999 );

/**
 * Dashboard: widget de boas-vindas com atalhos.
 */
function casa_aberta_dashboard_widgets() {
	wp_add_dashboard_widget(
		'casa_aberta_welcome',
		__( 'Casa Aberta · resumo', 'casa-aberta' ),
		'casa_aberta_dashboard_welcome_render'
	);

	// Limpa widgets que não fazem sentido pro fluxo de corretor.
	remove_meta_box( 'dashboard_quick_press',    'dashboard', 'side' );
	remove_meta_box( 'dashboard_primary',        'dashboard', 'side' );
	remove_meta_box( 'dashboard_incoming_links', 'dashboard', 'normal' );
	remove_meta_box( 'dashboard_recent_drafts',  'dashboard', 'side' );
	remove_meta_box( 'dashboard_recent_comments','dashboard', 'normal' );
	remove_meta_box( 'welcome_panel',            'dashboard', 'normal' );
}
add_action( 'wp_dashboard_setup', 'casa_aberta_dashboard_widgets' );

function casa_aberta_dashboard_welcome_render() {
	$imovel_count  = wp_count_posts( 'imovel' );
	$published     = isset( $imovel_count->publish ) ? (int) $imovel_count->publish : 0;
	$drafts        = isset( $imovel_count->draft )   ? (int) $imovel_count->draft   : 0;
	$bairros_count = wp_count_terms( array( 'taxonomy' => 'bairro', 'hide_empty' => false ) );
	$bairros_count = is_wp_error( $bairros_count ) ? 0 : (int) $bairros_count;

	$site_name = casa_aberta_opt( 'agent_name' );
	$home      = home_url( '/' );
	?>
	<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:18px;">
		<div style="padding:14px;border:1px solid #DBD4BF;border-radius:6px;">
			<div style="font-family:Georgia,serif;font-size:30px;color:#14140F;line-height:1;"><?php echo (int) $published; ?></div>
			<div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#888;margin-top:6px;"><?php esc_html_e( 'Imóveis publicados', 'casa-aberta' ); ?></div>
		</div>
		<div style="padding:14px;border:1px solid #DBD4BF;border-radius:6px;">
			<div style="font-family:Georgia,serif;font-size:30px;color:#14140F;line-height:1;"><?php echo (int) $drafts; ?></div>
			<div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#888;margin-top:6px;"><?php esc_html_e( 'Rascunhos', 'casa-aberta' ); ?></div>
		</div>
		<div style="padding:14px;border:1px solid #DBD4BF;border-radius:6px;">
			<div style="font-family:Georgia,serif;font-size:30px;color:#14140F;line-height:1;"><?php echo (int) $bairros_count; ?></div>
			<div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#888;margin-top:6px;"><?php esc_html_e( 'Bairros cadastrados', 'casa-aberta' ); ?></div>
		</div>
	</div>

	<p><strong><?php esc_html_e( 'Atalhos rápidos', 'casa-aberta' ); ?></strong></p>
	<ul style="margin:8px 0 18px;line-height:1.9;">
		<li>→ <a href="<?php echo esc_url( admin_url( 'post-new.php?post_type=imovel' ) ); ?>"><?php esc_html_e( 'Cadastrar novo imóvel', 'casa-aberta' ); ?></a></li>
		<li>→ <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=imovel' ) ); ?>"><?php esc_html_e( 'Ver todos os imóveis', 'casa-aberta' ); ?></a></li>
		<li>→ <a href="<?php echo esc_url( admin_url( 'edit-tags.php?taxonomy=bairro&post_type=imovel' ) ); ?>"><?php esc_html_e( 'Gerenciar bairros', 'casa-aberta' ); ?></a></li>
		<li>→ <a href="<?php echo esc_url( admin_url( 'customize.php' ) ); ?>"><?php esc_html_e( 'Personalizar o site', 'casa-aberta' ); ?></a></li>
		<li>→ <a href="<?php echo esc_url( $home ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Abrir site público ↗', 'casa-aberta' ); ?></a></li>
	</ul>

	<p style="margin:0;color:#888;font-size:12px;border-top:1px solid #f0f0f0;padding-top:14px;">
		<?php
		/* translators: %s site name */
		printf( esc_html__( 'Tema Casa Aberta · %s', 'casa-aberta' ), '<em>' . esc_html( $site_name ) . '</em>' );
		?>
	</p>
	<?php
}

/**
 * Esconde itens de "Atividade" e "Saúde do site" pra deixar dashboard limpo.
 */
function casa_aberta_remove_dashboard_widgets() {
	remove_meta_box( 'dashboard_site_health', 'dashboard', 'normal' );
	remove_meta_box( 'dashboard_activity',    'dashboard', 'normal' );
}
add_action( 'wp_dashboard_setup', 'casa_aberta_remove_dashboard_widgets', 99 );
