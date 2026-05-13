<?php
/**
 * Crop de imagens via CropperJS no upload.
 *
 * Após selecionar/upload no wp.media, um modal abre com CropperJS travado na
 * proporção alvo (4:3 padrão). O resultado vira um NOVO attachment salvo via
 * AJAX — preserva o original na biblioteca.
 *
 * @package CasaAberta
 */

if ( ! defined( 'ABSPATH' ) ) exit;

/**
 * Enqueue CropperJS + helper nas telas que usam wp.media (imovel + termos).
 */
function casa_aberta_crop_enqueue( $hook ) {
	global $post_type;
	$is_imovel_edit = in_array( $hook, array( 'post.php', 'post-new.php' ), true ) && $post_type === 'imovel';
	$is_term_screen = in_array( $hook, array( 'term.php', 'edit-tags.php' ), true )
		&& isset( $_GET['taxonomy'] ) && in_array( wp_unslash( $_GET['taxonomy'] ), array( 'bairro' ), true );

	if ( ! $is_imovel_edit && ! $is_term_screen ) return;

	wp_enqueue_style(
		'cropperjs',
		'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.css',
		array(),
		'1.6.2'
	);
	wp_enqueue_script(
		'cropperjs',
		'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.js',
		array(),
		'1.6.2',
		true
	);
	wp_enqueue_script(
		'casa-aberta-crop',
		CASA_ABERTA_URI . '/assets/js/casa-aberta-crop.js',
		array( 'cropperjs' ),
		casa_aberta_asset_version( 'assets/js/casa-aberta-crop.js' ),
		true
	);
	wp_localize_script( 'casa-aberta-crop', 'CasaAbertaCrop', array(
		'ajaxUrl' => admin_url( 'admin-ajax.php' ),
		'nonce'   => wp_create_nonce( 'casa_aberta_crop' ),
		'i18n'    => array(
			'title'   => __( 'Ajuste o enquadramento', 'casa-aberta' ),
			'hint'    => __( 'Arraste a área de corte. Use a roda do mouse para zoom.', 'casa-aberta' ),
			'apply'   => __( 'Aplicar corte', 'casa-aberta' ),
			'cancel'  => __( 'Cancelar', 'casa-aberta' ),
			'reset'   => __( 'Resetar', 'casa-aberta' ),
			'loading' => __( 'Salvando…', 'casa-aberta' ),
			'error'   => __( 'Erro ao salvar a imagem.', 'casa-aberta' ),
		),
	) );
}
add_action( 'admin_enqueue_scripts', 'casa_aberta_crop_enqueue', 20 );

/**
 * Enqueue do crop + hook do Customizer.
 */
function casa_aberta_crop_enqueue_customizer() {
	wp_enqueue_style(
		'cropperjs',
		'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.css',
		array(),
		'1.6.2'
	);
	wp_enqueue_script(
		'cropperjs',
		'https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.js',
		array(),
		'1.6.2',
		true
	);
	wp_enqueue_script(
		'casa-aberta-crop',
		CASA_ABERTA_URI . '/assets/js/casa-aberta-crop.js',
		array( 'cropperjs' ),
		casa_aberta_asset_version( 'assets/js/casa-aberta-crop.js' ),
		true
	);
	wp_localize_script( 'casa-aberta-crop', 'CasaAbertaCrop', array(
		'ajaxUrl' => admin_url( 'admin-ajax.php' ),
		'nonce'   => wp_create_nonce( 'casa_aberta_crop' ),
		'i18n'    => array(
			'title'   => __( 'Ajuste o enquadramento', 'casa-aberta' ),
			'hint'    => __( 'Arraste a área de corte. Use a roda do mouse para zoom.', 'casa-aberta' ),
			'apply'   => __( 'Aplicar corte', 'casa-aberta' ),
			'cancel'  => __( 'Cancelar', 'casa-aberta' ),
			'reset'   => __( 'Resetar', 'casa-aberta' ),
			'loading' => __( 'Salvando…', 'casa-aberta' ),
			'error'   => __( 'Erro ao salvar a imagem.', 'casa-aberta' ),
		),
	) );
	wp_enqueue_script(
		'casa-aberta-customizer-crop',
		CASA_ABERTA_URI . '/assets/js/customizer-crop.js',
		array( 'customize-controls', 'casa-aberta-crop' ),
		casa_aberta_asset_version( 'assets/js/customizer-crop.js' ),
		true
	);
	wp_enqueue_script(
		'casa-aberta-customizer-intro',
		CASA_ABERTA_URI . '/assets/js/customizer-intro.js',
		array( 'customize-controls' ),
		casa_aberta_asset_version( 'assets/js/customizer-intro.js' ),
		true
	);
}
add_action( 'customize_controls_enqueue_scripts', 'casa_aberta_crop_enqueue_customizer' );

/**
 * AJAX: recebe o blob cropado e salva como novo attachment.
 */
function casa_aberta_save_cropped() {
	if ( ! check_ajax_referer( 'casa_aberta_crop', 'nonce', false ) ) {
		wp_send_json_error( 'invalid_nonce', 403 );
	}
	if ( ! current_user_can( 'upload_files' ) ) {
		wp_send_json_error( 'forbidden', 403 );
	}
	if ( empty( $_FILES['file'] ) ) {
		wp_send_json_error( 'no_file', 400 );
	}

	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';

	$parent_post_id = isset( $_POST['parent_id'] ) ? (int) $_POST['parent_id'] : 0;
	$attachment_id  = media_handle_upload( 'file', $parent_post_id );

	if ( is_wp_error( $attachment_id ) ) {
		wp_send_json_error( $attachment_id->get_error_message(), 500 );
	}

	wp_send_json_success( array(
		'id'    => $attachment_id,
		'url'   => wp_get_attachment_url( $attachment_id ),
		'thumb' => wp_get_attachment_image_url( $attachment_id, 'medium' ),
	) );
}
add_action( 'wp_ajax_casa_aberta_save_cropped', 'casa_aberta_save_cropped' );
