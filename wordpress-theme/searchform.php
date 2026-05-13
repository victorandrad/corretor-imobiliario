<?php
/**
 * Search form.
 *
 * @package CasaAberta
 */
?>
<form role="search" method="get" class="search" action="<?php echo esc_url( home_url( '/' ) ); ?>" style="max-width:520px;">
	<label class="search-field" style="flex:1;">
		<label><?php esc_html_e( 'Buscar', 'casa-aberta' ); ?></label>
		<input type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'O que procura?', 'casa-aberta' ); ?>" />
	</label>
	<button class="search-go" type="submit"><i class="fa-solid fa-magnifying-glass"></i></button>
</form>
