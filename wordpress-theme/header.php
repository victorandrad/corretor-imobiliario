<?php
/**
 * Header — alinhado ao Nav.tsx do React.
 *
 * @package CasaAberta
 */
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<link rel="profile" href="https://gmpg.org/xfn/11" />
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<?php casa_aberta_render_intro(); ?>

<?php
function casa_aberta_is_link_active( $match ) {
	if ( $match === 'home' )    return is_front_page();
	if ( $match === 'imoveis' ) return is_post_type_archive( 'imovel' ) || is_singular( 'imovel' ) || is_tax( array( 'tipo_imovel', 'bairro', 'transacao' ) );
	return false;
}

/**
 * Fallback do wp_nav_menu — renderiza os 5 links default quando o usuário
 * não criou/atribuiu menu no Personalizar.
 */
function casa_aberta_default_nav_fallback() {
	$nav_links = array(
		array( 'url' => home_url( '/' ),                        'label' => __( 'Início', 'casa-aberta' ),  'match' => 'home' ),
		array( 'url' => get_post_type_archive_link( 'imovel' ), 'label' => __( 'Imóveis', 'casa-aberta' ), 'match' => 'imoveis' ),
		array( 'url' => home_url( '/#neighborhoods' ),          'label' => __( 'Bairros', 'casa-aberta' ), 'match' => 'neighborhoods' ),
		array( 'url' => home_url( '/#about' ),                  'label' => __( 'Sobre', 'casa-aberta' ),   'match' => 'about' ),
		array( 'url' => '#contact',                             'label' => __( 'Contato', 'casa-aberta' ), 'match' => 'contact' ),
	);
	foreach ( $nav_links as $l ) {
		printf(
			'<a href="%s" class="%s">%s</a>',
			esc_url( $l['url'] ),
			casa_aberta_is_link_active( $l['match'] ) ? 'is-active' : '',
			esc_html( $l['label'] )
		);
	}
}

// Logo: pega da custom-logo, ou tenta /assets/img/logo.png, ou cai pro nome do site.
$logo_id  = get_theme_mod( 'custom_logo' );
$logo_src = $logo_id ? wp_get_attachment_image_url( $logo_id, 'full' ) : '';
?>

<nav class="nav">
	<div class="nav-inner">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) . ' · ' . __( 'ir para o início', 'casa-aberta' ) ); ?>">
			<?php if ( $logo_src ) : ?>
				<img src="<?php echo esc_url( $logo_src ); ?>" alt="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>" style="height:44px;width:auto;display:block;" />
			<?php else : ?>
				<span style="font-family:var(--serif);font-size:22px;letter-spacing:.02em;color:var(--ink);">
					<?php echo esc_html( get_bloginfo( 'name' ) ); ?>
				</span>
			<?php endif; ?>
		</a>

		<div class="nav-links">
			<?php
			wp_nav_menu( array(
				'theme_location' => 'primary',
				'container'      => false,
				'menu_class'     => '',
				'items_wrap'     => '%3$s',
				'depth'          => 1,
				'fallback_cb'    => 'casa_aberta_default_nav_fallback',
			) );
			?>
		</div>

		<div class="nav-cta">
			<div class="nav-search" data-nav-search>
				<button type="button" class="nav-search-btn" data-nav-search-toggle aria-label="<?php esc_attr_e( 'Buscar imóvel', 'casa-aberta' ); ?>">
					<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
				</button>
				<input type="search" class="nav-search-input" placeholder="<?php esc_attr_e( 'Buscar imóvel...', 'casa-aberta' ); ?>" data-nav-search-input hidden />
				<div class="nav-search-results" data-nav-search-results hidden></div>
			</div>

			<?php if ( casa_aberta_opt( 'phone_display' ) ) : ?>
				<a class="btn btn-ghost btn-sm nav-cta-phone" href="#contact">
					<i class="fa-solid fa-phone"></i> <?php echo esc_html( casa_aberta_opt( 'phone_display' ) ); ?>
				</a>
			<?php endif; ?>

			<a class="btn btn-clay btn-sm nav-cta-search" href="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>">
				<?php esc_html_e( 'Buscar imóvel', 'casa-aberta' ); ?>
			</a>

			<button type="button" class="nav-hamburger" aria-label="<?php esc_attr_e( 'Abrir menu', 'casa-aberta' ); ?>" aria-expanded="false" aria-controls="nav-mobile" data-nav-hamburger>
				<i class="fa-solid fa-bars" aria-hidden="true" data-nav-hamburger-icon></i>
			</button>
		</div>
	</div>

	<div id="nav-mobile" class="nav-mobile" hidden>
		<div class="nav-mobile-search">
			<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
			<input type="search" placeholder="<?php esc_attr_e( 'Buscar imóvel...', 'casa-aberta' ); ?>" data-nav-mobile-search />
			<button type="button" class="nav-mobile-search-clear" hidden data-nav-mobile-search-clear aria-label="<?php esc_attr_e( 'Limpar', 'casa-aberta' ); ?>">
				<i class="fa-solid fa-xmark" aria-hidden="true"></i>
			</button>
		</div>
		<div class="nav-mobile-search-results" data-nav-mobile-search-results hidden></div>

		<?php
		wp_nav_menu( array(
			'theme_location' => 'primary',
			'container'      => false,
			'menu_class'     => '',
			'items_wrap'     => '%3$s',
			'depth'          => 1,
			'fallback_cb'    => 'casa_aberta_default_nav_fallback',
		) );
		?>

		<div class="nav-mobile-ctas">
			<?php if ( casa_aberta_opt( 'phone_display' ) ) : ?>
				<a class="btn btn-ghost btn-sm" href="#contact">
					<i class="fa-solid fa-phone"></i> <?php echo esc_html( casa_aberta_opt( 'phone_display' ) ); ?>
				</a>
			<?php endif; ?>
			<a class="btn btn-clay btn-sm" href="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>">
				<?php esc_html_e( 'Buscar imóvel', 'casa-aberta' ); ?>
			</a>
		</div>
	</div>
</nav>

<main id="primary" class="site-main">
