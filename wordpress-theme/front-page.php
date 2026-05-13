<?php
/**
 * Front page (home). Estrutura alinhada ao Home.tsx do React.
 *
 * @package CasaAberta
 */

get_header();

// ─── Queries ────────────────────────────────────────────────────────────────
$featured = new WP_Query( array(
	'post_type'      => 'imovel',
	'posts_per_page' => 6,
	'no_found_rows'  => true,
) );

$bairro_terms = get_terms( array(
	'taxonomy'   => 'bairro',
	'hide_empty' => true,
	'number'     => 8,
) );

$tipos = get_terms( array( 'taxonomy' => 'tipo_imovel', 'hide_empty' => true ) );

// Bounds dinâmicos do range — mesmos do archive.
$home_bounds = casa_aberta_filter_bounds();
$home_venda_max   = max( 3000000, (int) ceil( ( $home_bounds['venda']['max']   ?: 3000000 ) / 100000 ) * 100000 );
$home_aluguel_max = max( 15000,   (int) ceil( ( $home_bounds['aluguel']['max'] ?: 15000 )   / 1000 )   * 1000 );
$home_range_json  = wp_json_encode( array(
	'venda'   => array( 'min' => 100000, 'max' => $home_venda_max,   'step' => 50000 ),
	'aluguel' => array( 'min' => 1000,   'max' => $home_aluguel_max, 'step' => 500 ),
) );
?>

<section class="hero" id="hero">
	<div class="wrap">
		<div class="hero-grid">
			<div class="hero-copy">
				<div class="hero-meta">
					<span class="hero-meta-rule" aria-hidden="true"></span>
					<span class="hero-meta-text"><?php echo esc_html( casa_aberta_opt( 'hero_eyebrow_left' ) ); ?></span>
					<span class="hero-meta-dot" aria-hidden="true">·</span>
					<span class="hero-meta-text"><?php echo esc_html( casa_aberta_opt( 'hero_eyebrow_right' ) ); ?></span>
				</div>
				<h1>
					<?php echo esc_html( casa_aberta_opt( 'hero_title_top' ) ); ?><br />
					<?php echo esc_html( casa_aberta_opt( 'hero_title_bottom' ) ); ?>
					<?php if ( casa_aberta_opt( 'hero_title_em' ) ) : ?>
						<em><?php echo esc_html( casa_aberta_opt( 'hero_title_em' ) ); ?></em>
					<?php endif; ?>.
				</h1>
				<p class="hero-lede"><?php echo esc_html( casa_aberta_opt( 'hero_lede' ) ); ?></p>
				<div class="hero-actions">
					<a class="btn btn-clay" href="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>">
						<?php echo esc_html( casa_aberta_opt( 'hero_cta_primary' ) ); ?>
					</a>
					<a class="btn btn-ghost" href="#contact" data-anchor-contact>
						<i class="fa-brands fa-whatsapp"></i> <?php echo esc_html( casa_aberta_opt( 'hero_cta_secondary' ) ); ?>
					</a>
				</div>
			</div>
			<aside class="hero-info">
				<div class="hero-info-head">
					<span class="hero-info-kicker"><?php esc_html_e( 'Como posso ajudar', 'casa-aberta' ); ?></span>
					<span class="hero-info-rule" aria-hidden="true"></span>
				</div>
				<ul class="hero-services" aria-label="<?php esc_attr_e( 'Serviços', 'casa-aberta' ); ?>">
					<?php
					$services = array(
						array( 'Comprar', 'Curadoria pessoal de casas e apartamentos' ),
						array( 'Vender',  'Avaliação criteriosa e divulgação cuidadosa' ),
						array( 'Alugar',  'Locação residencial com contrato seguro' ),
						array( 'Avaliar', 'Laudo técnico para venda, partilha ou seguro' ),
					);
					foreach ( $services as $i => $s ) : ?>
						<li>
							<span class="hs-num"><?php echo esc_html( str_pad( $i + 1, 2, '0', STR_PAD_LEFT ) ); ?></span>
							<div class="hs-text">
								<strong><?php echo esc_html( __( $s[0], 'casa-aberta' ) ); ?></strong>
								<span><?php echo esc_html( __( $s[1], 'casa-aberta' ) ); ?></span>
							</div>
						</li>
					<?php endforeach; ?>
				</ul>
				<dl class="hero-trust">
					<div>
						<dt><?php esc_html_e( 'Cobertura', 'casa-aberta' ); ?></dt>
						<dd><?php echo esc_html( casa_aberta_opt( 'region' ) ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Atendimento', 'casa-aberta' ); ?></dt>
						<dd><?php esc_html_e( 'Pessoal, do contato à chave', 'casa-aberta' ); ?></dd>
					</div>
					<div>
						<dt><?php esc_html_e( 'Resposta', 'casa-aberta' ); ?></dt>
						<dd><?php esc_html_e( 'Em até 2h, dias úteis', 'casa-aberta' ); ?></dd>
					</div>
				</dl>
			</aside>
		</div>

		<!-- Search bar -->
		<form class="search" method="get" action="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>" data-home-search data-bounds='<?php echo $home_range_json; ?>'>
			<div class="search-toggle" role="tablist">
				<?php foreach ( array( 'venda' => 'Comprar', 'aluguel' => 'Alugar', 'ambos' => 'Ambos' ) as $val => $label ) : ?>
					<label class="<?php echo $val === 'venda' ? 'is-on' : ''; ?>">
						<input type="radio" name="tx" value="<?php echo esc_attr( $val ); ?>" <?php checked( $val, 'venda' ); ?> hidden />
						<?php echo esc_html__( $label, 'casa-aberta' ); ?>
					</label>
				<?php endforeach; ?>
			</div>
			<label class="search-field">
				<span><?php esc_html_e( 'Tipo', 'casa-aberta' ); ?></span>
				<select name="tipo[]">
					<option value=""><?php esc_html_e( 'Todos', 'casa-aberta' ); ?></option>
					<?php foreach ( $tipos as $t ) : ?>
						<option value="<?php echo esc_attr( $t->slug ); ?>"><?php echo esc_html( $t->name ); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
			<label class="search-field">
				<span><?php esc_html_e( 'Bairro', 'casa-aberta' ); ?></span>
				<select name="bairro[]">
					<option value=""><?php esc_html_e( 'Todos', 'casa-aberta' ); ?></option>
					<?php foreach ( $bairro_terms as $b ) : ?>
						<option value="<?php echo esc_attr( $b->slug ); ?>"><?php echo esc_html( $b->name ); ?></option>
					<?php endforeach; ?>
				</select>
			</label>
			<label class="search-field" data-home-range-field>
				<span data-home-range-label><?php esc_html_e( 'Qualquer', 'casa-aberta' ); ?></span>
				<input type="range" name="max" min="100000" max="<?php echo (int) $home_venda_max; ?>" step="50000" value="<?php echo (int) $home_venda_max; ?>" data-home-range />
			</label>
			<button class="search-go" type="submit">
				<i class="fa-solid fa-magnifying-glass"></i> <?php esc_html_e( 'Ver imóveis', 'casa-aberta' ); ?>
			</button>
		</form>

		<!-- Stats -->
		<?php
		$stats = array(
			array( casa_aberta_opt( 'stat_1_value' ), casa_aberta_opt( 'stat_1_label' ) ),
			array( casa_aberta_opt( 'stat_2_value' ), casa_aberta_opt( 'stat_2_label' ) ),
			array( casa_aberta_opt( 'stat_3_value' ), casa_aberta_opt( 'stat_3_label' ) ),
		);
		$stats = array_filter( $stats, function ( $s ) { return $s[0] || $s[1]; } );
		if ( ! empty( $stats ) ) : ?>
			<div class="hero-stats">
				<?php foreach ( $stats as $s ) : ?>
					<div>
						<div class="v"><?php echo esc_html( $s[0] ); ?></div>
						<div class="k"><?php echo esc_html( $s[1] ); ?></div>
					</div>
				<?php endforeach; ?>
			</div>
		<?php endif; ?>
	</div>
</section>

<?php if ( $featured->have_posts() ) : ?>
<section class="section">
	<div class="wrap">
		<div class="section-head">
			<div class="body">
				<span class="section-num"><?php esc_html_e( 'Em destaque', 'casa-aberta' ); ?></span>
				<h2 class="section-title"><?php esc_html_e( 'Seleção da semana', 'casa-aberta' ); ?></h2>
				<p class="section-sub"><?php esc_html_e( 'Uma curadoria curta dos imóveis que merecem atenção agora.', 'casa-aberta' ); ?></p>
			</div>
			<div class="ctas">
				<a class="btn btn-ghost btn-sm" href="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>">
					<?php esc_html_e( 'Ver todos', 'casa-aberta' ); ?> <i class="fa-solid fa-arrow-right"></i>
				</a>
			</div>
		</div>
		<div class="cards">
			<?php $i = 1; while ( $featured->have_posts() ) : $featured->the_post(); ?>
				<?php casa_aberta_render_card( get_the_ID(), $i++ ); ?>
			<?php endwhile; wp_reset_postdata(); ?>
		</div>
	</div>
</section>
<?php endif; ?>

<?php
$about_body   = casa_aberta_opt( 'about_body' );
$about_title  = casa_aberta_opt( 'about_title' );
$about_em     = casa_aberta_opt( 'about_title_em' );
$about_photo  = casa_aberta_opt( 'about_photo' );
$about_kicker = casa_aberta_opt( 'about_kicker' );

// 4 pares dt/dd. Se dd vier vazio, cai pra fallback baseado em outras configs.
$dl_items = array();
for ( $i = 1; $i <= 4; $i++ ) {
	$dt = casa_aberta_opt( "about_dl_{$i}_dt" );
	$dd = casa_aberta_opt( "about_dl_{$i}_dd" );
	if ( ! $dd ) {
		// Fallbacks razoáveis baseados no rótulo.
		$slug = strtolower( $dt );
		if ( strpos( $slug, 'creci' )       !== false ) $dd = casa_aberta_opt( 'creci' );
		elseif ( strpos( $slug, 'atende' )  !== false ) $dd = casa_aberta_opt( 'region' );
		elseif ( strpos( $slug, 'email' )   !== false || strpos( $slug, 'e-mail' ) !== false ) $dd = casa_aberta_opt( 'email' );
		elseif ( strpos( $slug, 'whatsapp' )!== false || strpos( $slug, 'telefone' ) !== false ) $dd = casa_aberta_opt( 'phone_display' );
	}
	if ( $dt && $dd ) $dl_items[] = array( $dt, $dd );
}
?>
<section class="section alt" id="about">
	<div class="wrap about-grid">
		<div class="about-photo">
			<?php if ( $about_photo ) : ?>
				<img src="<?php echo esc_url( $about_photo ); ?>" alt="<?php echo esc_attr( casa_aberta_opt( 'agent_name' ) ); ?>" data-parallax="0.1" loading="lazy" />
			<?php else : ?>
				<div class="about-photo-placeholder" aria-hidden="true">
					<i class="fa-solid fa-user" aria-hidden="true"></i>
				</div>
			<?php endif; ?>
			<?php if ( casa_aberta_opt( 'about_photo_tag' ) ) : ?>
				<span class="about-photo-tag"><?php echo esc_html( casa_aberta_opt( 'about_photo_tag' ) ); ?></span>
			<?php endif; ?>
		</div>
		<div>
			<?php if ( $about_kicker ) : ?>
				<span class="section-num"><?php echo esc_html( $about_kicker ); ?></span>
			<?php endif; ?>
			<h2 class="about-h">
				<?php
				$lines = preg_split( '/\r?\n/', (string) $about_title );
				$last  = count( $lines ) - 1;
				foreach ( $lines as $i => $line ) {
					if ( $i > 0 ) echo '<br />';
					echo esc_html( $line );
					if ( $i !== $last ) echo ' ';
				}
				if ( $about_em ) {
					echo ' <em>' . esc_html( $about_em ) . '</em>';
				}
				echo '.';
				?>
			</h2>
			<?php
			$paragraphs = $about_body ? preg_split( '/\r?\n\r?\n+/', trim( $about_body ) ) : array();
			foreach ( $paragraphs as $p ) : ?>
				<p class="about-body"><?php echo esc_html( $p ); ?></p>
			<?php endforeach; ?>
			<?php if ( ! empty( $dl_items ) ) : ?>
				<dl class="about-list">
					<?php foreach ( $dl_items as $item ) : ?>
						<div>
							<dt><?php echo esc_html( $item[0] ); ?></dt>
							<dd><?php echo esc_html( $item[1] ); ?></dd>
						</div>
					<?php endforeach; ?>
				</dl>
			<?php endif; ?>
		</div>
	</div>
</section>

<?php if ( ! empty( $bairro_terms ) ) : ?>
<section class="section" id="neighborhoods">
	<div class="wrap">
		<div class="section-head">
			<div class="body">
				<span class="section-num"><?php esc_html_e( 'Bairros', 'casa-aberta' ); ?></span>
				<h2 class="section-title">
					<?php
					/* translators: %s = city */
					printf( esc_html__( '%s, rua por rua.', 'casa-aberta' ), '<em>' . esc_html( casa_aberta_opt( 'city' ) ) . '</em>' );
					?>
				</h2>
				<p class="section-sub"><?php esc_html_e( 'Cada bairro tem um ritmo diferente. Veja onde sua próxima casa pode estar.', 'casa-aberta' ); ?></p>
			</div>
		</div>
		<div class="bairros">
			<?php foreach ( $bairro_terms as $term ) :
				$b = casa_aberta_bairro_data( $term ); ?>
				<a class="bairro" href="<?php echo esc_url( $b['url'] ); ?>">
					<div class="bairro-img">
						<?php if ( $b['image'] ) : ?>
							<img src="<?php echo esc_url( $b['image'] ); ?>" alt="<?php echo esc_attr( $b['name'] ); ?>" loading="lazy" />
						<?php endif; ?>
					</div>
					<div>
						<div class="bairro-name"><?php echo esc_html( $b['name'] ); ?></div>
						<div class="bairro-meta">
							<?php
							/* translators: 1: count, 2: optional note */
							printf(
								esc_html( _n( '%1$d imóvel%2$s', '%1$d imóveis%2$s', $b['count'], 'casa-aberta' ) ),
								(int) $b['count'],
								$b['note'] ? esc_html( ' · ' . $b['note'] ) : ''
							);
							?>
						</div>
					</div>
				</a>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<?php endif; ?>

<?php
$testis = array();
for ( $i = 1; $i <= 3; $i++ ) {
	$q = casa_aberta_opt( "testi_{$i}_quote" );
	if ( ! $q ) continue;
	$testis[] = array(
		'quote' => $q,
		'name'  => casa_aberta_opt( "testi_{$i}_name" ),
		'role'  => casa_aberta_opt( "testi_{$i}_role" ),
		'photo' => get_theme_mod( "casa_aberta_testi_{$i}_photo", '' ),
	);
}
if ( ! empty( $testis ) ) : ?>
<section class="section alt">
	<div class="wrap">
		<div class="section-head">
			<div class="body">
				<span class="section-num"><?php esc_html_e( 'Pessoas', 'casa-aberta' ); ?></span>
				<h2 class="section-title">
					<?php esc_html_e( 'Quem já mora', 'casa-aberta' ); ?><br />
					<?php esc_html_e( 'em uma chave dessas.', 'casa-aberta' ); ?>
				</h2>
			</div>
		</div>
		<div class="testis">
			<?php foreach ( $testis as $t ) : ?>
				<div class="testi">
					<p class="testi-quote">
						<span class="testi-q">&ldquo;</span><?php echo esc_html( $t['quote'] ); ?><span class="testi-q">&rdquo;</span>
					</p>
					<div class="testi-by">
						<?php if ( $t['photo'] ) : ?>
							<div class="testi-av">
								<img src="<?php echo esc_url( $t['photo'] ); ?>" alt="" />
							</div>
						<?php endif; ?>
						<div>
							<?php if ( $t['name'] ) : ?><div class="testi-name"><?php echo esc_html( $t['name'] ); ?></div><?php endif; ?>
							<?php if ( $t['role'] ) : ?><div class="testi-role"><?php echo esc_html( $t['role'] ); ?></div><?php endif; ?>
						</div>
					</div>
				</div>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<?php endif; ?>

<?php
get_footer();
