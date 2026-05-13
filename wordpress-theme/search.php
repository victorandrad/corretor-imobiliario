<?php
/**
 * Search results.
 *
 * @package CasaAberta
 */

get_header();
?>

<section class="section">
	<div class="wrap">
		<header class="search-page-head">
			<span class="section-num"><?php esc_html_e( 'Busca', 'casa-aberta' ); ?></span>
			<h1 class="section-title">
				<?php
				/* translators: %s search term */
				printf( esc_html__( 'Resultados para "%s"', 'casa-aberta' ), '<em>' . esc_html( get_search_query() ) . '</em>' );
				?>
			</h1>
		</header>

		<?php if ( have_posts() ) : ?>
			<div class="grid grid-cards">
				<?php $i = 1; while ( have_posts() ) : the_post(); ?>
					<?php if ( get_post_type() === 'imovel' ) : ?>
						<?php casa_aberta_render_card( get_the_ID(), $i++ ); ?>
					<?php else : ?>
						<article <?php post_class( 'card' ); ?>>
							<div class="card-body">
								<h2 class="card-title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
								<div class="card-foot"><?php the_excerpt(); ?></div>
							</div>
						</article>
					<?php endif; ?>
				<?php endwhile; ?>
			</div>
			<nav class="pagination"><?php the_posts_pagination(); ?></nav>
		<?php else : ?>
			<p class="no-results"><?php esc_html_e( 'Nada encontrado.', 'casa-aberta' ); ?></p>
			<?php get_search_form(); ?>
		<?php endif; ?>
	</div>
</section>

<?php
get_footer();
