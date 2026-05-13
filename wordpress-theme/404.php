<?php
/**
 * 404 template.
 *
 * @package CasaAberta
 */

get_header();
?>

<section class="section">
	<div class="wrap" style="text-align:center;padding:120px 0;">
		<span class="section-num" style="justify-content:center;display:inline-flex;"><?php esc_html_e( 'Erro 404', 'casa-aberta' ); ?></span>
		<h1 class="section-title" style="margin-top:18px;"><?php esc_html_e( 'Página não encontrada', 'casa-aberta' ); ?></h1>
		<p class="section-sub" style="margin:18px auto 0;"><?php esc_html_e( 'O endereço pode ter mudado ou o conteúdo foi removido.', 'casa-aberta' ); ?></p>
		<div class="hero-actions" style="justify-content:center;margin-top:32px;">
			<a class="btn btn-clay" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Voltar para o início', 'casa-aberta' ); ?></a>
			<a class="btn btn-ghost" href="<?php echo esc_url( get_post_type_archive_link( 'imovel' ) ); ?>"><?php esc_html_e( 'Ver imóveis', 'casa-aberta' ); ?></a>
		</div>
	</div>
</section>

<?php
get_footer();
