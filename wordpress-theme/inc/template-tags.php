<?php
/**
 * Template tags reutilizáveis.
 *
 * @package CasaAberta
 */

if ( ! defined( 'ABSPATH' ) ) exit;

/**
 * Retorna metadados resumidos de um imóvel.
 */
function casa_aberta_imovel_meta( $post_id = null ) {
	$post_id = $post_id ?: get_the_ID();
	$meta = array();
	foreach ( array_keys( casa_aberta_imovel_fields() ) as $key ) {
		$meta[ $key ] = get_post_meta( $post_id, '_casa_aberta_' . $key, true );
	}
	$tx = wp_get_post_terms( $post_id, 'transacao', array( 'fields' => 'names' ) );
	$tipo = wp_get_post_terms( $post_id, 'tipo_imovel', array( 'fields' => 'names' ) );
	$bairro = wp_get_post_terms( $post_id, 'bairro', array( 'fields' => 'names' ) );
	$meta['transacao']   = ! empty( $tx ) ? $tx[0] : '';
	$meta['tipo_label']  = ! empty( $tipo ) ? $tipo[0] : '';
	$meta['bairro_label']= ! empty( $bairro ) ? $bairro[0] : '';
	return $meta;
}

/**
 * Renderiza um card de imóvel (estrutura igual ao PropCard.tsx do React).
 *
 * @param int  $post_id  ID do imóvel.
 * @param int  $num      Numeração visível ("01", "02"…). Passe null para ocultar.
 * @param bool $dense    Card mais compacto (usado na busca).
 */
function casa_aberta_render_card( $post_id, $num = null, $dense = false ) {
	$meta      = casa_aberta_imovel_meta( $post_id );
	$thumb     = get_the_post_thumbnail_url( $post_id, 'casa-aberta-card' );
	$permalink = get_permalink( $post_id );
	$is_rent   = ( strtolower( $meta['transacao'] ) === 'aluguel' );
	$tx_label  = $is_rent ? __( 'Para alugar', 'casa-aberta' ) : __( 'À venda', 'casa-aberta' );

	$price_value = $is_rent ? (float) $meta['rent'] : (float) $meta['price'];
	$specs_parts = array();
	if ( $meta['bedrooms'] )  $specs_parts[] = (int) $meta['bedrooms'] . ' dorm';
	if ( $meta['bathrooms'] ) $specs_parts[] = (int) $meta['bathrooms'] . ' banh';
	if ( $meta['parking'] )   $specs_parts[] = (int) $meta['parking'] . ( (int) $meta['parking'] > 1 ? ' vagas' : ' vaga' );
	if ( $meta['area'] )      $specs_parts[] = (int) $meta['area'] . ' m²';
	?>
	<a class="card fade-in" href="<?php echo esc_url( $permalink ); ?>">
		<div class="card-img">
			<?php if ( $thumb ) : ?>
				<img src="<?php echo esc_url( $thumb ); ?>" alt="<?php echo esc_attr( get_the_title( $post_id ) ); ?>" loading="lazy" />
			<?php endif; ?>
			<?php if ( $num !== null ) : ?>
				<span class="card-num"><?php echo esc_html( str_pad( (string) $num, 2, '0', STR_PAD_LEFT ) ); ?></span>
			<?php endif; ?>
			<span class="card-tx"><?php echo esc_html( $tx_label ); ?></span>
		</div>
		<div class="card-body">
			<div class="card-loc-line">
				<?php if ( $meta['bairro_label'] ) : ?>
					<span class="card-loc"><?php echo esc_html( $meta['bairro_label'] ); ?></span>
					<span class="card-loc-sep" aria-hidden="true"></span>
				<?php endif; ?>
				<span class="card-region"><?php echo esc_html( $meta['tipo_label'] ); ?></span>
			</div>
			<h3 class="card-title"<?php echo $dense ? ' style="font-size:22px;"' : ''; ?>>
				<?php echo esc_html( get_the_title( $post_id ) ); ?>
			</h3>
			<div class="card-foot">
				<span class="card-specs-mini"><?php echo esc_html( implode( ' · ', $specs_parts ) ); ?></span>
				<span class="card-price">
					<?php echo esc_html( casa_aberta_fmt_brl_short( $price_value ) ); ?>
					<?php if ( $is_rent ) : ?><small>/mês</small><?php endif; ?>
				</span>
			</div>
		</div>
	</a>
	<?php
}

/**
 * Renderiza intro splash (se habilitado).
 */
function casa_aberta_render_intro() {
	$is_preview = is_customize_preview();
	if ( ! $is_preview && ! casa_aberta_opt( 'enable_intro' ) ) return;
	if ( ! is_front_page() ) return;
	$logo_id      = get_theme_mod( 'custom_logo' );
	$logo_url     = $logo_id ? wp_get_attachment_image_url( $logo_id, 'full' ) : '';
	$marker       = casa_aberta_opt( 'intro_marker' );
	$tagline_em   = casa_aberta_opt( 'intro_tagline_em' );
	$tagline_aft  = casa_aberta_opt( 'intro_tagline_after' );
	$show_foot    = casa_aberta_opt( 'intro_show_foot' );
	?>
	<div id="intro" aria-hidden="true" data-casa-aberta-intro>
		<div class="intro-bg" aria-hidden="true"></div>
		<div class="intro-grain" aria-hidden="true"></div>
		<div class="intro-stage">
			<?php if ( $marker ) : ?>
				<div class="intro-marker">
					<span class="intro-marker-dot"></span>
					<span class="intro-marker-text"><?php echo esc_html( $marker ); ?></span>
					<span class="intro-marker-dot"></span>
				</div>
			<?php endif; ?>
			<?php if ( $logo_url ) : ?>
			<div class="intro-logo-wrap">
				<span class="intro-glow" aria-hidden="true"></span>
				<img src="<?php echo esc_url( $logo_url ); ?>" alt="" class="intro-logo" />
			</div>
			<?php endif; ?>
			<div class="intro-rule-row">
				<span class="intro-rule"></span>
				<span class="intro-monogram"><?php echo esc_html( casa_aberta_initials( casa_aberta_opt( 'agent_name' ) ) ); ?></span>
				<span class="intro-rule"></span>
			</div>
			<div class="intro-name"><?php echo esc_html( casa_aberta_opt( 'agent_name' ) ); ?></div>
			<?php if ( $tagline_em || $tagline_aft ) : ?>
				<div class="intro-tagline">
					<?php if ( $tagline_em ) : ?><em><?php echo esc_html( $tagline_em ); ?></em><?php endif; ?>
					<?php if ( $tagline_em && $tagline_aft ) echo ' '; ?>
					<?php if ( $tagline_aft ) echo esc_html( $tagline_aft ); ?>
				</div>
			<?php endif; ?>
			<?php if ( $show_foot ) : ?>
				<div class="intro-foot">
					<span><?php echo esc_html( casa_aberta_opt( 'creci' ) ); ?></span>
					<span class="intro-foot-sep">·</span>
					<span><?php echo esc_html( casa_aberta_opt( 'city' ) . ' · ' . casa_aberta_opt( 'state' ) ); ?></span>
				</div>
			<?php endif; ?>
		</div>
	</div>
	<?php
}

/**
 * Inicial(is) do nome para o monograma.
 */
function casa_aberta_initials( $name ) {
	$parts = preg_split( '/\s+/', trim( $name ) );
	$initials = array();
	foreach ( $parts as $p ) {
		if ( $p === '' ) continue;
		$initials[] = mb_strtoupper( mb_substr( $p, 0, 1 ) );
		if ( count( $initials ) >= 2 ) break;
	}
	return implode( ' · ', $initials );
}

/**
 * FAB WhatsApp.
 */
function casa_aberta_render_wapp_fab() {
	if ( ! casa_aberta_opt( 'enable_wapp_fab' ) ) return;
	if ( ! casa_aberta_opt( 'whatsapp_number' ) ) return;
	?>
	<a class="np-wapp-fab" href="<?php echo esc_url( casa_aberta_whatsapp_url() ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php esc_attr_e( 'Falar no WhatsApp', 'casa-aberta' ); ?>">
		<span class="np-wapp-fab-pulse" aria-hidden="true"></span>
		<i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
		<span class="np-wapp-fab-tip"><?php esc_html_e( 'Fale no WhatsApp', 'casa-aberta' ); ?></span>
	</a>
	<?php
}

/**
 * Filtros JSON pra o JS (range de preço por modo).
 */
function casa_aberta_filter_bounds() {
	$query = new WP_Query( array(
		'post_type'      => 'imovel',
		'posts_per_page' => -1,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	) );
	$prices = array( 'venda' => array(), 'aluguel' => array() );
	foreach ( $query->posts as $pid ) {
		$tx = wp_get_post_terms( $pid, 'transacao', array( 'fields' => 'slugs' ) );
		$tx = ! empty( $tx ) ? $tx[0] : 'venda';
		$key = ( $tx === 'aluguel' ) ? 'aluguel' : 'venda';
		$val = (float) get_post_meta( $pid, ( $key === 'aluguel' ? '_casa_aberta_rent' : '_casa_aberta_price' ), true );
		if ( $val > 0 ) $prices[ $key ][] = $val;
	}
	return array(
		'venda'   => array(
			'min' => $prices['venda']   ? min( $prices['venda'] )   : 0,
			'max' => $prices['venda']   ? max( $prices['venda'] )   : 0,
		),
		'aluguel' => array(
			'min' => $prices['aluguel'] ? min( $prices['aluguel'] ) : 0,
			'max' => $prices['aluguel'] ? max( $prices['aluguel'] ) : 0,
		),
	);
}
