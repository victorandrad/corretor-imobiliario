<?php
/**
 * Single imóvel.
 *
 * @package CasaAberta
 */

get_header();
the_post();

$meta = casa_aberta_imovel_meta( get_the_ID() );

$gallery_ids = array_filter( array_map( 'absint', explode( ',', (string) $meta['gallery_ids'] ) ) );
$cover_id    = get_post_thumbnail_id( get_the_ID() );
if ( $cover_id && ! in_array( $cover_id, $gallery_ids, true ) ) {
	array_unshift( $gallery_ids, $cover_id );
}

$features = array_filter( array_map( 'trim', explode( "\n", (string) $meta['features'] ) ) );
$is_rent  = ( strtolower( $meta['transacao'] ) === 'aluguel' );
$price    = $is_rent && ! empty( $meta['rent'] )
	? casa_aberta_fmt_brl( $meta['rent'] )
	: ( ! empty( $meta['price'] ) ? casa_aberta_fmt_brl( $meta['price'] ) : '' );

$code = $meta['code'] ? strtoupper( $meta['code'] ) : strtoupper( substr( get_post_field( 'post_name' ), 0, 12 ) );

$wapp_message = sprintf(
	/* translators: 1: property title, 2: code */
	__( 'Olá! Tenho interesse no imóvel %1$s. Código %2$s.', 'casa-aberta' ),
	get_the_title(),
	$code
);

// Maps query.
$maps_q = ( $meta['lat'] && $meta['lng'] ) ? $meta['lat'] . ',' . $meta['lng'] : rawurlencode( $meta['address'] ?: get_the_title() );

// Similar properties (same transaction, exclude self).
$similar_args = array(
	'post_type'      => 'imovel',
	'posts_per_page' => 3,
	'post__not_in'   => array( get_the_ID() ),
	'no_found_rows'  => true,
);
$tx_terms = wp_get_post_terms( get_the_ID(), 'transacao', array( 'fields' => 'slugs' ) );
if ( ! empty( $tx_terms ) ) {
	$similar_args['tax_query'] = array(
		array(
			'taxonomy' => 'transacao',
			'field'    => 'slug',
			'terms'    => $tx_terms[0],
		),
	);
}
$similar = new WP_Query( $similar_args );

// JSON-LD.
$json_ld = array(
	'@context'    => 'https://schema.org',
	'@type'       => 'RealEstateListing',
	'name'        => get_the_title(),
	'description' => wp_strip_all_tags( get_the_excerpt() ),
	'url'         => get_permalink(),
);
if ( $cover_id ) {
	$json_ld['image'] = wp_get_attachment_image_url( $cover_id, 'casa-aberta-cover' );
}
if ( ! empty( $meta['price'] ) || ! empty( $meta['rent'] ) ) {
	$json_ld['offers'] = array(
		'@type'         => 'Offer',
		'price'         => $is_rent ? $meta['rent'] : $meta['price'],
		'priceCurrency' => 'BRL',
		'availability'  => 'https://schema.org/InStock',
	);
}

// Agent photo (Customizer).
$agent_photo = casa_aberta_opt( 'agent_photo' );
?>

<article class="detail fade-in" id="imovel-<?php the_ID(); ?>">
	<script type="application/ld+json"><?php echo wp_json_encode( $json_ld ); ?></script>

	<div class="wrap">
		<nav class="crumbs" aria-label="<?php esc_attr_e( 'Trilha', 'casa-aberta' ); ?>">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Início', 'casa-aberta' ); ?></a>
			<span>/</span>
			<a href="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>"><?php esc_html_e( 'Imóveis', 'casa-aberta' ); ?></a>
			<?php if ( $meta['bairro_label'] ) : ?>
				<span>/</span>
				<span style="color: var(--ink);"><?php echo esc_html( $meta['bairro_label'] ); ?></span>
			<?php endif; ?>
		</nav>

		<header class="detail-head">
			<div>
				<span class="loc">
					<i class="fa-solid fa-location-dot" aria-hidden="true" style="font-size:12px;"></i>
					<?php
					$loc_parts = array_filter( array( $meta['bairro_label'], casa_aberta_opt( 'region' ) ) );
					echo esc_html( implode( ' · ', $loc_parts ) );
					?>
				</span>
				<h1><?php the_title(); ?></h1>
			</div>
			<div class="detail-actions">
				<button type="button" class="icon-btn" aria-label="<?php esc_attr_e( 'Compartilhar', 'casa-aberta' ); ?>" data-share>
					<i class="fa-solid fa-arrow-up-from-bracket" aria-hidden="true"></i>
				</button>
				<a class="btn btn-clay btn-sm" href="<?php echo esc_url( casa_aberta_whatsapp_url( $wapp_message ) ); ?>" target="_blank" rel="noopener noreferrer">
					<i class="fa-brands fa-whatsapp"></i> <?php esc_html_e( 'WhatsApp', 'casa-aberta' ); ?>
				</a>
			</div>
		</header>

		<?php if ( ! empty( $gallery_ids ) ) :
			$urls = array();
			foreach ( $gallery_ids as $aid ) {
				$urls[] = wp_get_attachment_image_url( $aid, 'casa-aberta-cover' );
			}
			$urls = array_filter( $urls );
		?>
		<div class="carousel" data-carousel data-urls='<?php echo wp_json_encode( array_values( $urls ) ); ?>'>
			<div class="carousel-main">
				<img src="<?php echo esc_url( $urls[0] ); ?>" alt="<?php echo esc_attr( get_the_title() ); ?>" data-carousel-img />
				<?php if ( count( $urls ) > 1 ) : ?>
					<button type="button" class="carousel-nav prev" data-carousel-prev aria-label="<?php esc_attr_e( 'Anterior', 'casa-aberta' ); ?>">
						<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
					</button>
					<button type="button" class="carousel-nav next" data-carousel-next aria-label="<?php esc_attr_e( 'Próxima', 'casa-aberta' ); ?>">
						<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
					</button>
					<span class="carousel-counter" data-carousel-counter>1 / <?php echo count( $urls ); ?></span>
				<?php endif; ?>
			</div>
			<?php if ( count( $urls ) > 1 ) : ?>
				<div class="carousel-thumbs">
					<?php foreach ( array_values( $gallery_ids ) as $i => $aid ) : ?>
						<button type="button" data-idx="<?php echo (int) $i; ?>" class="<?php echo $i === 0 ? 'is-on' : ''; ?>" aria-label="<?php echo esc_attr( sprintf( __( 'Foto %d', 'casa-aberta' ), $i + 1 ) ); ?>">
							<?php echo wp_get_attachment_image( $aid, 'thumbnail' ); ?>
						</button>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
		</div>
		<?php endif; ?>

		<div class="detail-body">
			<div>
				<div class="specs">
					<?php if ( $meta['bedrooms'] ) : ?>
						<div>
							<div class="v"><?php echo (int) $meta['bedrooms']; ?></div>
							<div class="k"><?php esc_html_e( 'Dormitórios', 'casa-aberta' ); ?></div>
						</div>
					<?php endif; ?>
					<?php if ( $meta['bathrooms'] ) : ?>
						<div>
							<div class="v"><?php echo (int) $meta['bathrooms']; ?></div>
							<div class="k"><?php esc_html_e( 'Banheiros', 'casa-aberta' ); ?></div>
						</div>
					<?php endif; ?>
					<?php if ( $meta['parking'] ) : ?>
						<div>
							<div class="v"><?php echo (int) $meta['parking']; ?></div>
							<div class="k"><?php esc_html_e( 'Vagas', 'casa-aberta' ); ?></div>
						</div>
					<?php endif; ?>
					<?php if ( $meta['area'] ) : ?>
						<div>
							<div class="v"><?php echo (int) $meta['area']; ?></div>
							<div class="k"><?php esc_html_e( 'm² úteis', 'casa-aberta' ); ?></div>
						</div>
					<?php endif; ?>
				</div>

				<h3><?php esc_html_e( 'Sobre o imóvel', 'casa-aberta' ); ?></h3>
				<?php
				$content = get_the_content();
				if ( $content ) {
					echo wp_kses_post( wpautop( $content ) );
				} elseif ( get_the_excerpt() ) {
					echo '<p>' . esc_html( get_the_excerpt() ) . '</p>';
				}
				?>

				<?php if ( ! empty( $features ) ) : ?>
					<h3><?php esc_html_e( 'Características', 'casa-aberta' ); ?></h3>
					<ul class="feats">
						<?php foreach ( $features as $f ) : ?>
							<li><?php echo esc_html( $f ); ?></li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>

				<?php if ( $meta['lat'] && $meta['lng'] ) : ?>
					<h3><?php esc_html_e( 'Localização', 'casa-aberta' ); ?></h3>
					<div style="font-size: 14px; color: var(--ink-2); margin-top: 4px; margin-bottom: 10px;">
						<?php echo esc_html( $meta['address'] ?: ( $meta['bairro_label'] . ' · ' . casa_aberta_opt( 'city' ) . '/' . casa_aberta_opt( 'state' ) ) ); ?>
					</div>
					<div class="detail-map leaflet-host"
						data-lat="<?php echo esc_attr( $meta['lat'] ); ?>"
						data-lng="<?php echo esc_attr( $meta['lng'] ); ?>"
						data-label="<?php echo esc_attr( $meta['map_label'] ?: get_the_title() ); ?>"
						data-title="<?php echo esc_attr( get_the_title() ); ?>"
						data-price="<?php echo esc_attr( $price . ( $is_rent ? '/mês' : '' ) ); ?>">
					</div>
					<div class="map-actions">
						<a class="btn btn-ghost btn-sm" href="https://www.google.com/maps/search/?api=1&query=<?php echo esc_attr( $maps_q ); ?>" target="_blank" rel="noopener noreferrer">
							<i class="fa-solid fa-up-right-from-square" aria-hidden="true" style="font-size:12px;"></i>
							<?php esc_html_e( 'Abrir no Google Maps', 'casa-aberta' ); ?>
						</a>
						<a class="btn btn-ghost btn-sm" href="https://www.google.com/maps/dir/?api=1&destination=<?php echo esc_attr( $maps_q ); ?>" target="_blank" rel="noopener noreferrer">
							<i class="fa-solid fa-diamond-turn-right" aria-hidden="true" style="font-size:12px;"></i>
							<?php esc_html_e( 'Como chegar', 'casa-aberta' ); ?>
						</a>
					</div>
				<?php endif; ?>
			</div>

			<aside class="aside">
				<span class="card-loc" style="font-family: var(--mono); font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--ink-2);">
					<?php echo esc_html( $is_rent ? __( 'Aluguel mensal', 'casa-aberta' ) : __( 'Valor de venda', 'casa-aberta' ) ); ?>
				</span>
				<div class="price">
					<?php echo esc_html( $price ); ?>
					<?php if ( $is_rent ) : ?><small><?php esc_html_e( '/mês', 'casa-aberta' ); ?></small><?php endif; ?>
				</div>
				<hr />
				<div class="who">
					<div class="who-av">
						<?php if ( $agent_photo ) : ?>
							<img src="<?php echo esc_url( $agent_photo ); ?>" alt="<?php echo esc_attr( casa_aberta_opt( 'agent_name' ) ); ?>" />
						<?php else : ?>
							<i class="fa-solid fa-user" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:var(--ink-3);"></i>
						<?php endif; ?>
					</div>
					<div>
						<div class="who-name"><?php echo esc_html( casa_aberta_opt( 'agent_name' ) ); ?></div>
						<div class="who-role">
							<?php
							/* translators: %s creci */
							printf( esc_html__( 'Corretor responsável · %s', 'casa-aberta' ), esc_html( casa_aberta_opt( 'creci' ) ) );
							?>
						</div>
					</div>
				</div>
				<a class="btn btn-clay" href="<?php echo esc_url( casa_aberta_whatsapp_url( $wapp_message ) ); ?>" target="_blank" rel="noopener noreferrer">
					<i class="fa-brands fa-whatsapp"></i> <?php esc_html_e( 'Conversar agora no WhatsApp', 'casa-aberta' ); ?>
				</a>
				<?php if ( casa_aberta_opt( 'phone_display' ) ) : ?>
					<a class="btn btn-ghost" href="tel:<?php echo esc_attr( preg_replace( '/\D/', '', casa_aberta_opt( 'whatsapp_number' ) ) ); ?>">
						<i class="fa-solid fa-phone"></i> <?php esc_html_e( 'Agendar visita', 'casa-aberta' ); ?>
					</a>
				<?php endif; ?>
				<hr />
				<div style="font-size: 12px; color: var(--ink-2); line-height: 1.5;">
					<?php
					/* translators: 1: property code */
					printf(
						esc_html__( 'Cód. %1$s · Atualizado %2$s · Visitação com agendamento.', 'casa-aberta' ),
						'<strong style="color: var(--ink);">' . esc_html( $code ) . '</strong>',
						esc_html( human_time_diff( get_the_modified_time( 'U' ), current_time( 'U' ) ) )
					);
					?>
				</div>
			</aside>
		</div>

		<?php if ( $similar->have_posts() ) : ?>
			<h3 style="font-family: var(--serif); font-size: 32px; margin-top: 64px;">
				<?php esc_html_e( 'Talvez também te interesse', 'casa-aberta' ); ?>
			</h3>
			<div class="cards" style="margin-top: 24px;">
				<?php $i = 1; while ( $similar->have_posts() ) : $similar->the_post(); ?>
					<?php casa_aberta_render_card( get_the_ID(), $i++ ); ?>
				<?php endwhile; wp_reset_postdata(); ?>
			</div>
		<?php endif; ?>
	</div>
</article>

<?php
get_footer();
