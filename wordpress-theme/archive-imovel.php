<?php
/**
 * Archive (busca) — imóveis. Estrutura alinhada ao Search.tsx do React.
 *
 * @package CasaAberta
 */

get_header();

// ─── Parse URL params ──────────────────────────────────────────────────────
$tx      = isset( $_GET['tx'] )      ? sanitize_key( wp_unslash( $_GET['tx'] ) )            : 'venda';
if ( ! in_array( $tx, array( 'venda', 'aluguel', 'ambos' ), true ) ) $tx = 'venda';

$tipos     = isset( $_GET['tipo'] )    ? array_values( array_filter( array_map( 'sanitize_key', (array) wp_unslash( $_GET['tipo'] ) ) ) )    : array();
$bairros   = isset( $_GET['bairro'] )  ? array_values( array_filter( array_map( 'sanitize_key', (array) wp_unslash( $_GET['bairro'] ) ) ) )  : array();
$quartos   = isset( $_GET['quartos'] ) ? array_values( array_filter( array_map( 'sanitize_text_field', (array) wp_unslash( $_GET['quartos'] ) ) ) ) : array();
$vagas_min = isset( $_GET['vagas'] )   ? (int) $_GET['vagas']  : 0;
$max_price = isset( $_GET['max'] )     ? (int) $_GET['max']    : 0;
$sort      = isset( $_GET['sort'] )    ? sanitize_key( wp_unslash( $_GET['sort'] ) ) : 'relevant';
$view      = isset( $_GET['view'] ) && $_GET['view'] === 'map' ? 'map' : 'grid';

// ─── Termos disponíveis pros chips ─────────────────────────────────────────
$all_tipos    = get_terms( array( 'taxonomy' => 'tipo_imovel', 'hide_empty' => false ) );
$all_bairros  = get_terms( array( 'taxonomy' => 'bairro',      'hide_empty' => false ) );
$all_quartos  = array( 1, 2, 3, 4, '5+' );

// ─── Range de preço dinâmico ───────────────────────────────────────────────
$bounds   = casa_aberta_filter_bounds();
$price_min = ( $tx === 'aluguel' ) ? 1000 : 100000;
$price_max = ( $tx === 'aluguel' )
	? max( 15000,    ceil( ( $bounds['aluguel']['max'] ?: 15000 )    / 1000 )   * 1000 )
	: max( 3000000,  ceil( ( $bounds['venda']['max']   ?: 3000000 ) / 100000 ) * 100000 );
$price_step = ( $tx === 'aluguel' ) ? 500 : 50000;
$price_val  = $max_price > 0 ? $max_price : $price_max;

// ─── WP_Query ──────────────────────────────────────────────────────────────
$args = array(
	'post_type'      => 'imovel',
	'posts_per_page' => 24,
	'paged'          => max( 1, get_query_var( 'paged' ) ),
);

$tax_query = array();
if ( $tx !== 'ambos' ) {
	$tax_query[] = array( 'taxonomy' => 'transacao', 'field' => 'slug', 'terms' => $tx );
}
if ( ! empty( $tipos ) )   $tax_query[] = array( 'taxonomy' => 'tipo_imovel', 'field' => 'slug', 'terms' => $tipos );
if ( ! empty( $bairros ) ) $tax_query[] = array( 'taxonomy' => 'bairro',      'field' => 'slug', 'terms' => $bairros );
if ( count( $tax_query ) > 1 ) $tax_query['relation'] = 'AND';
if ( ! empty( $tax_query ) ) $args['tax_query'] = $tax_query;

$meta_query = array();
if ( $price_val < $price_max ) {
	if ( $tx === 'ambos' ) {
		// Em Ambos: aceita imóveis cujo preço de venda OU aluguel estejam
		// entre 1 e max. BETWEEN [1, X] exclui zeros/strings vazias (posts
		// sem o meta preenchido viram 0 na conversão NUMERIC).
		$meta_query[] = array(
			'relation' => 'OR',
			array( 'key' => '_casa_aberta_price', 'value' => array( 1, $price_val ), 'compare' => 'BETWEEN', 'type' => 'NUMERIC' ),
			array( 'key' => '_casa_aberta_rent',  'value' => array( 1, $price_val ), 'compare' => 'BETWEEN', 'type' => 'NUMERIC' ),
		);
	} else {
		$meta_key = ( $tx === 'aluguel' ) ? '_casa_aberta_rent' : '_casa_aberta_price';
		$meta_query[] = array(
			'key'     => $meta_key,
			'value'   => array( 1, $price_val ),
			'compare' => 'BETWEEN',
			'type'    => 'NUMERIC',
		);
	}
}
if ( $vagas_min > 0 ) {
	$meta_query[] = array(
		'key'     => '_casa_aberta_parking',
		'value'   => $vagas_min,
		'compare' => '>=',
		'type'    => 'NUMERIC',
	);
}
if ( ! empty( $quartos ) ) {
	$nums = array();
	$five_plus = false;
	foreach ( $quartos as $q ) {
		if ( $q === '5+' ) { $five_plus = true; continue; }
		$nums[] = (int) $q;
	}
	$bq = array( 'relation' => 'OR' );
	if ( ! empty( $nums ) ) {
		$bq[] = array( 'key' => '_casa_aberta_bedrooms', 'value' => $nums, 'compare' => 'IN', 'type' => 'NUMERIC' );
	}
	if ( $five_plus ) {
		$bq[] = array( 'key' => '_casa_aberta_bedrooms', 'value' => 5, 'compare' => '>=', 'type' => 'NUMERIC' );
	}
	$meta_query[] = $bq;
}
if ( ! empty( $meta_query ) ) {
	if ( count( $meta_query ) > 1 ) $meta_query['relation'] = 'AND';
	$args['meta_query'] = $meta_query;
}

// Sort.
switch ( $sort ) {
	case 'price-asc':
		$args['orderby']  = 'meta_value_num';
		$args['meta_key'] = ( $tx === 'aluguel' ) ? '_casa_aberta_rent' : '_casa_aberta_price';
		$args['order']    = 'ASC';
		break;
	case 'price-desc':
		$args['orderby']  = 'meta_value_num';
		$args['meta_key'] = ( $tx === 'aluguel' ) ? '_casa_aberta_rent' : '_casa_aberta_price';
		$args['order']    = 'DESC';
		break;
	case 'area-desc':
		$args['orderby']  = 'meta_value_num';
		$args['meta_key'] = '_casa_aberta_area';
		$args['order']    = 'DESC';
		break;
}

$results = new WP_Query( $args );

// ─── Pontos pro mapa ───────────────────────────────────────────────────────
$map_points = array();
foreach ( $results->posts as $p ) {
	$lat = (float) get_post_meta( $p->ID, '_casa_aberta_lat', true );
	$lng = (float) get_post_meta( $p->ID, '_casa_aberta_lng', true );
	if ( ! $lat || ! $lng ) continue;
	$tx_terms     = wp_get_post_terms( $p->ID, 'transacao',   array( 'fields' => 'slugs' ) );
	$tipo_terms   = wp_get_post_terms( $p->ID, 'tipo_imovel', array( 'fields' => 'names' ) );
	$bairro_terms = wp_get_post_terms( $p->ID, 'bairro',      array( 'fields' => 'names' ) );
	$ptx          = ! empty( $tx_terms ) ? $tx_terms[0] : 'venda';
	$value        = ( $ptx === 'aluguel' )
		? casa_aberta_fmt_brl_short( (float) get_post_meta( $p->ID, '_casa_aberta_rent', true ) ) . '/mês'
		: casa_aberta_fmt_brl_short( (float) get_post_meta( $p->ID, '_casa_aberta_price', true ) );
	$map_points[] = array(
		'id'       => $p->ID,
		'lat'      => $lat,
		'lng'      => $lng,
		'title'    => get_the_title( $p->ID ),
		'price'    => $value,
		'type'     => ! empty( $tipo_terms )   ? $tipo_terms[0]   : '',
		'bairro'   => ! empty( $bairro_terms ) ? $bairro_terms[0] : '',
		'area'     => (int) get_post_meta( $p->ID, '_casa_aberta_area',     true ),
		'bedrooms' => (int) get_post_meta( $p->ID, '_casa_aberta_bedrooms', true ),
		'cover'    => get_the_post_thumbnail_url( $p->ID, 'casa-aberta-card' ),
		'url'      => get_permalink( $p->ID ),
	);
}

$active_filters_count = count( $tipos ) + count( $bairros ) + count( $quartos ) + ( $vagas_min > 0 ? 1 : 0 );
$tx_label = $tx === 'venda' ? __( 'Para comprar', 'casa-aberta' ) : ( $tx === 'aluguel' ? __( 'Para alugar', 'casa-aberta' ) : __( 'Comprar e alugar', 'casa-aberta' ) );
?>

<div class="search-head">
	<div class="wrap">
		<span class="eyebrow"><?php esc_html_e( 'Busca avançada', 'casa-aberta' ); ?></span>
		<h1>
			<?php
			/* translators: %s = region (e.g. "Salto e região") */
			$region = casa_aberta_opt( 'region' );
			$h1 = sprintf( __( 'Imóveis em %s', 'casa-aberta' ), $region );
			$parts = preg_split( '/\s(?:e|em)\s/i', $region, 2 );
			if ( count( $parts ) === 2 ) {
				echo esc_html( sprintf( __( 'Imóveis em %s', 'casa-aberta' ), $parts[0] ) ) . '<br />' . esc_html( 'e ' . $parts[1] );
			} else {
				echo esc_html( $h1 );
			}
			?>
		</h1>
		<div class="meta-row">
			<span><?php echo esc_html( sprintf( _n( '%d resultado', '%d resultados', $results->found_posts, 'casa-aberta' ), $results->found_posts ) ); ?></span>
			<span>·</span>
			<span><?php echo esc_html( $tx_label ); ?></span>
			<?php if ( ! empty( $bairros ) ) :
				$names = array();
				foreach ( $bairros as $b_slug ) {
					$t = get_term_by( 'slug', $b_slug, 'bairro' );
					if ( $t ) $names[] = $t->name;
				}
				if ( $names ) : ?>
					<span>·</span>
					<span><?php echo esc_html( implode( ', ', $names ) ); ?></span>
				<?php endif;
			endif; ?>
		</div>
	</div>
</div>

<div class="wrap search-layout">
	<form id="search-form" method="get" action="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>">

		<aside class="filters" data-filters>
			<div class="filter-group">
				<h4><?php esc_html_e( 'Operação', 'casa-aberta' ); ?></h4>
				<div class="search-toggle" style="background: transparent;">
					<?php foreach ( array( 'venda' => __( 'Comprar', 'casa-aberta' ), 'aluguel' => __( 'Alugar', 'casa-aberta' ), 'ambos' => __( 'Ambos', 'casa-aberta' ) ) as $val => $label ) : ?>
						<label class="<?php echo $tx === $val ? 'is-on' : ''; ?>">
							<input type="radio" name="tx" value="<?php echo esc_attr( $val ); ?>" <?php checked( $tx, $val ); ?> hidden />
							<?php echo esc_html( $label ); ?>
						</label>
					<?php endforeach; ?>
				</div>
			</div>

			<div class="filter-group">
				<h4><?php esc_html_e( 'Tipo', 'casa-aberta' ); ?></h4>
				<div class="chip-row">
					<?php foreach ( $all_tipos as $t ) :
						$is_on = in_array( $t->slug, $tipos, true ); ?>
						<label class="chip <?php echo $is_on ? 'is-on' : ''; ?>">
							<input type="checkbox" name="tipo[]" value="<?php echo esc_attr( $t->slug ); ?>" <?php checked( $is_on ); ?> hidden />
							<?php echo esc_html( $t->name ); ?>
						</label>
					<?php endforeach; ?>
				</div>
			</div>

			<div class="filter-group">
				<h4><?php echo $tx === 'aluguel' ? esc_html__( 'Aluguel até', 'casa-aberta' ) : esc_html__( 'Preço até', 'casa-aberta' ); ?></h4>
				<div class="range">
					<span data-price-display style="color:#2A211A;font-family:var(--serif);font-size:18px;">
						<?php
						if ( $price_val >= $price_max ) {
							esc_html_e( 'Qualquer', 'casa-aberta' );
						} else {
							echo esc_html( casa_aberta_fmt_brl_short( $price_val ) . ( $tx === 'aluguel' ? '/mês' : '' ) );
						}
						?>
					</span>
				</div>
				<input type="range"
					name="max"
					min="<?php echo (int) $price_min; ?>"
					max="<?php echo (int) $price_max; ?>"
					step="<?php echo (int) $price_step; ?>"
					value="<?php echo (int) $price_val; ?>"
					data-price-slider
					data-tx="<?php echo esc_attr( $tx ); ?>"
				/>
			</div>

			<div class="filter-group">
				<h4><?php esc_html_e( 'Quartos', 'casa-aberta' ); ?></h4>
				<div class="chip-row">
					<?php foreach ( $all_quartos as $q ) :
						$is_on = in_array( (string) $q, array_map( 'strval', $quartos ), true ); ?>
						<label class="chip <?php echo $is_on ? 'is-on' : ''; ?>">
							<input type="checkbox" name="quartos[]" value="<?php echo esc_attr( $q ); ?>" <?php checked( $is_on ); ?> hidden />
							<?php echo esc_html( $q ); ?>
						</label>
					<?php endforeach; ?>
				</div>
			</div>

			<div class="filter-group">
				<h4><?php esc_html_e( 'Vagas (mínimo)', 'casa-aberta' ); ?></h4>
				<div class="chip-row">
					<?php foreach ( array( 0, 1, 2, 3, 4 ) as $v ) :
						$is_on = ( $vagas_min === $v ); ?>
						<label class="chip <?php echo $is_on ? 'is-on' : ''; ?>">
							<input type="radio" name="vagas" value="<?php echo (int) $v; ?>" <?php checked( $is_on ); ?> hidden />
							<?php echo $v === 0 ? esc_html__( 'Qualquer', 'casa-aberta' ) : esc_html( $v . '+' ); ?>
						</label>
					<?php endforeach; ?>
				</div>
			</div>

			<div class="filter-group">
				<h4><?php esc_html_e( 'Bairro', 'casa-aberta' ); ?></h4>
				<div class="chip-row">
					<?php foreach ( $all_bairros as $b ) :
						$is_on = in_array( $b->slug, $bairros, true ); ?>
						<label class="chip <?php echo $is_on ? 'is-on' : ''; ?>">
							<input type="checkbox" name="bairro[]" value="<?php echo esc_attr( $b->slug ); ?>" <?php checked( $is_on ); ?> hidden />
							<?php echo esc_html( $b->name ); ?>
						</label>
					<?php endforeach; ?>
				</div>
			</div>

			<a class="btn btn-ghost btn-sm" href="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>">
				<?php esc_html_e( 'Limpar filtros', 'casa-aberta' ); ?>
			</a>

			<input type="hidden" name="sort" value="<?php echo esc_attr( $sort ); ?>" data-sort-input />
			<input type="hidden" name="view" value="<?php echo esc_attr( $view ); ?>" data-view-input />
		</aside>

		<div style="width: 100%;">
			<div class="search-filter-toggle">
				<button type="button" class="chip" data-filters-toggle>
					<i class="fa-solid fa-sliders" aria-hidden="true"></i>
					<span data-filters-label><?php esc_html_e( 'Filtros', 'casa-aberta' ); ?></span>
					<?php if ( $active_filters_count > 0 ) : ?>
						<span class="filter-badge"><?php echo (int) $active_filters_count; ?></span>
					<?php endif; ?>
					<span class="filter-chevron"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span>
				</button>
			</div>

			<div class="results-bar">
				<span class="count"><?php echo esc_html( sprintf( _n( '%d imóvel', '%d imóveis', $results->found_posts, 'casa-aberta' ), $results->found_posts ) ); ?></span>
				<select name="sort_select" data-sort-select style="background:transparent;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-family:var(--mono);font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:var(--ink-2);">
					<option value="relevant"   <?php selected( $sort, 'relevant' ); ?>><?php esc_html_e( 'Mais relevantes', 'casa-aberta' ); ?></option>
					<option value="price-asc"  <?php selected( $sort, 'price-asc' ); ?>><?php esc_html_e( 'Preço · menor → maior', 'casa-aberta' ); ?></option>
					<option value="price-desc" <?php selected( $sort, 'price-desc' ); ?>><?php esc_html_e( 'Preço · maior → menor', 'casa-aberta' ); ?></option>
					<option value="area-desc"  <?php selected( $sort, 'area-desc' ); ?>><?php esc_html_e( 'Área · maior', 'casa-aberta' ); ?></option>
				</select>
				<div class="view-toggle" data-view-toggle>
					<button type="button" class="<?php echo $view === 'grid' ? 'is-on' : ''; ?>" data-view-btn="grid"><?php esc_html_e( 'Grade', 'casa-aberta' ); ?></button>
					<button type="button" class="<?php echo $view === 'map' ? 'is-on' : ''; ?>" data-view-btn="map"><?php esc_html_e( 'Mapa', 'casa-aberta' ); ?></button>
				</div>
			</div>

			<?php if ( $view === 'grid' ) : ?>
				<?php if ( $results->have_posts() ) : ?>
					<div class="results-grid cards">
						<?php $i = 1; while ( $results->have_posts() ) : $results->the_post(); ?>
							<?php casa_aberta_render_card( get_the_ID(), $i++ ); ?>
						<?php endwhile; wp_reset_postdata(); ?>
					</div>
					<nav class="pagination">
						<?php
						echo paginate_links( array(
							'total'   => $results->max_num_pages,
							'current' => max( 1, get_query_var( 'paged' ) ),
							'add_args' => array_filter( array(
								'tx'      => $tx !== 'venda' ? $tx : false,
								'tipo'    => $tipos ?: false,
								'bairro'  => $bairros ?: false,
								'quartos' => $quartos ?: false,
								'vagas'   => $vagas_min ?: false,
								'max'     => $max_price ?: false,
								'sort'    => $sort !== 'relevant' ? $sort : false,
							) ),
						) );
						?>
					</nav>
				<?php else : ?>
					<div class="results-empty">
						<?php esc_html_e( 'Nenhum imóvel para esses filtros.', 'casa-aberta' ); ?><br />
						<?php esc_html_e( 'Tenta soltar um pouco?', 'casa-aberta' ); ?>
					</div>
				<?php endif; ?>
			<?php else : ?>
				<div class="search-map leaflet-host" data-points='<?php echo wp_json_encode( $map_points ); ?>'></div>
			<?php endif; ?>
		</div>
	</form>
</div>

<?php
get_footer();
