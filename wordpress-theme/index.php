<?php
/**
 * Index — fallback genérico.
 *
 * @package CasaAberta
 */

get_header();
?>

<section class="section">
	<div class="wrap">
		<?php if ( have_posts() ) : ?>
			<header class="section-head">
				<div class="body">
					<span class="section-num"><?php esc_html_e( 'Blog', 'casa-aberta' ); ?></span>
					<h1 class="section-title"><?php is_home() ? bloginfo( 'name' ) : the_archive_title(); ?></h1>
				</div>
			</header>
			<div class="grid grid-posts">
				<?php while ( have_posts() ) : the_post(); ?>
					<article id="post-<?php the_ID(); ?>" <?php post_class( 'card' ); ?>>
						<?php if ( has_post_thumbnail() ) : ?>
							<a class="card-media" href="<?php the_permalink(); ?>">
								<?php the_post_thumbnail( 'casa-aberta-card' ); ?>
							</a>
						<?php endif; ?>
						<div class="card-body">
							<h2 class="card-title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
							<div class="card-foot"><?php the_excerpt(); ?></div>
						</div>
					</article>
				<?php endwhile; ?>
			</div>
			<nav class="pagination">
				<?php
				the_posts_pagination( array(
					'mid_size'  => 2,
					'prev_text' => __( '« Anterior', 'casa-aberta' ),
					'next_text' => __( 'Próximo »', 'casa-aberta' ),
				) );
				?>
			</nav>
		<?php else : ?>
			<p><?php esc_html_e( 'Nada por aqui ainda.', 'casa-aberta' ); ?></p>
		<?php endif; ?>
	</div>
</section>

<?php
get_footer();
