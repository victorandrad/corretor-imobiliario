<?php
/**
 * Meta boxes para o CPT imovel.
 *
 * @package CasaAberta
 */

if ( ! defined( 'ABSPATH' ) ) exit;

/**
 * Lista de campos do imóvel (chave + config).
 */
function casa_aberta_imovel_fields() {
	return array(
		'price'       => array( 'type' => 'number' ),
		'rent'        => array( 'type' => 'number' ),
		'area'        => array( 'type' => 'number' ),
		'bedrooms'    => array( 'type' => 'number' ),
		'bathrooms'   => array( 'type' => 'number' ),
		'parking'     => array( 'type' => 'number' ),
		'address'     => array( 'type' => 'text' ),
		'code'        => array( 'type' => 'text' ),
		'lat'         => array( 'type' => 'text' ),
		'lng'         => array( 'type' => 'text' ),
		'map_label'   => array( 'type' => 'text' ),
		'features'    => array( 'type' => 'textarea' ),
		'gallery_ids' => array( 'type' => 'gallery' ),
	);
}

function casa_aberta_register_meta_boxes() {
	add_meta_box(
		'casa_aberta_imovel_details',
		__( 'Detalhes do imóvel', 'casa-aberta' ),
		'casa_aberta_render_meta_box',
		'imovel',
		'normal',
		'high'
	);
}
add_action( 'add_meta_boxes', 'casa_aberta_register_meta_boxes' );

function casa_aberta_render_meta_box( $post ) {
	wp_nonce_field( 'casa_aberta_save_meta', 'casa_aberta_meta_nonce' );
	$m = array();
	foreach ( array_keys( casa_aberta_imovel_fields() ) as $k ) {
		$m[ $k ] = get_post_meta( $post->ID, '_casa_aberta_' . $k, true );
	}
	?>
	<style>
		.ca-meta { display: flex; flex-direction: column; gap: 22px; max-width: 920px; }
		.ca-meta-section { padding-top: 18px; border-top: 1px solid #e0e0e0; }
		.ca-meta-section:first-child { padding-top: 0; border-top: 0; }
		.ca-meta-section > h2 {
			margin: 0 0 12px; font-size: 13px; text-transform: uppercase;
			letter-spacing: 0.08em; color: #666; font-weight: 600;
		}
		.ca-meta-row { display: grid; gap: 14px; }
		.ca-meta-row.cols-2 { grid-template-columns: 1fr 1fr; }
		.ca-meta-row.cols-4 { grid-template-columns: repeat(4, 1fr); }
		.ca-meta-field { display: flex; flex-direction: column; gap: 4px; }
		.ca-meta-field > label { font-weight: 600; font-size: 13px; color: #1d2327; }
		.ca-meta-field > .hint { color: #757575; font-size: 12px; }
		.ca-meta-field input[type="text"],
		.ca-meta-field input[type="number"],
		.ca-meta-field textarea {
			width: 100%; padding: 6px 10px; border: 1px solid #8c8f94;
			border-radius: 4px; font-size: 14px; line-height: 1.4;
		}
		.ca-meta-field textarea { min-height: 110px; resize: vertical; }

		.ca-meta-map { width: 100%; height: 320px; background: #f0f0f0; border: 1px solid #ccd0d4; border-radius: 4px; }
		.ca-meta-geo { display: flex; gap: 8px; margin-bottom: 10px; }
		.ca-meta-geo input { flex: 1; padding: 6px 10px; border: 1px solid #8c8f94; border-radius: 4px; }

		.ca-meta-gallery-preview { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; margin-top: 10px; }
		.ca-meta-gallery-preview .ca-thumb {
			position: relative; aspect-ratio: 4 / 3; overflow: hidden;
			border-radius: 4px; border: 1px solid #ccd0d4; background: #f0f0f0;
			cursor: grab; transition: transform .15s, box-shadow .15s, border-color .15s;
		}
		.ca-meta-gallery-preview .ca-thumb:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.12); }
		.ca-meta-gallery-preview .ca-thumb.is-dragging { opacity: 0.4; cursor: grabbing; }
		.ca-meta-gallery-preview .ca-thumb.is-over { border-color: #2271b1; border-style: dashed; }
		.ca-meta-gallery-preview .ca-thumb.is-cover { border-color: #C8A23A; border-width: 2px; }
		.ca-meta-gallery-preview img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
		.ca-meta-gallery-preview .ca-thumb-rm {
			position: absolute; top: 4px; right: 4px; width: 22px; height: 22px;
			border: 0; background: rgba(0,0,0,0.65); color: #fff; border-radius: 50%;
			cursor: pointer; font-size: 14px; line-height: 1; display: inline-flex;
			align-items: center; justify-content: center; padding: 0; z-index: 2;
		}
		.ca-meta-gallery-preview .ca-thumb-cover {
			position: absolute; bottom: 4px; left: 4px;
			background: #C8A23A; color: #14140F; font-size: 10px; font-weight: 700;
			letter-spacing: 0.06em; padding: 3px 7px; border-radius: 2px;
			text-transform: uppercase;
		}
		.ca-meta-gallery-empty {
			padding: 18px; border: 1px dashed #8c8f94; border-radius: 4px;
			color: #757575; font-size: 13px; text-align: center;
		}

		/* Currency mask */
		.ca-currency-wrap {
			display: flex; align-items: stretch;
			border: 1px solid #8c8f94; border-radius: 4px; overflow: hidden;
			background: #fff;
		}
		.ca-currency-prefix, .ca-currency-suffix {
			display: inline-flex; align-items: center;
			padding: 0 10px;
			background: #f6f7f7;
			color: #50575e;
			font-size: 13px;
			font-weight: 600;
			border-right: 1px solid #ccd0d4;
		}
		.ca-currency-suffix { border-right: 0; border-left: 1px solid #ccd0d4; }
		.ca-currency-wrap input {
			flex: 1; min-width: 0;
			border: 0 !important; padding: 6px 10px !important;
			outline: none; font-size: 14px;
			border-radius: 0 !important;
			box-shadow: none !important;
		}
		.ca-currency-wrap:focus-within { border-color: #2271b1; box-shadow: 0 0 0 1px #2271b1; }

		/* Address actions */
		.ca-address-actions { display: flex; gap: 6px; margin-top: 4px; flex-wrap: wrap; }
		.ca-address-actions button { font-size: 12px; }

		/* Mobile (≤782px = breakpoint padrão do WP admin) */
		@media (max-width: 782px) {
			.ca-meta { gap: 18px; max-width: 100%; }
			.ca-meta-row.cols-2 { grid-template-columns: 1fr; }
			.ca-meta-row.cols-4 { grid-template-columns: repeat(2, 1fr); }
			.ca-meta-section > h2 { font-size: 12px; margin-bottom: 10px; }
			.ca-meta-map { height: 260px; }
			.ca-meta-geo { flex-wrap: wrap; }
			.ca-meta-geo input { flex: 1 1 100%; }
			.ca-meta-gallery-preview { grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 6px; }
			.ca-meta-gallery-preview .ca-thumb-cover {
				font-size: 9px; padding: 2px 5px;
			}
			.ca-currency-prefix, .ca-currency-suffix { padding: 0 8px; font-size: 12px; }
			.ca-meta-field input[type="text"],
			.ca-meta-field input[type="number"],
			.ca-meta-field textarea,
			.ca-currency-wrap input { font-size: 16px !important; } /* evita zoom no iOS */
		}

		@media (max-width: 480px) {
			.ca-meta-row.cols-4 { grid-template-columns: 1fr 1fr; gap: 10px; }
			.ca-meta-map { height: 220px; }
			.ca-meta-gallery-preview { grid-template-columns: repeat(3, 1fr); }
			#casa_aberta_gallery_pick,
			#casa_aberta_gallery_clear { display: block; width: 100%; margin: 0 0 6px 0 !important; }
		}
		.ca-meta-advanced[open] summary { margin-bottom: 12px; }
		.ca-meta-advanced summary {
			cursor: pointer; font-weight: 600; font-size: 13px; color: #1d2327;
			padding: 8px 0; user-select: none;
		}
		.ca-meta-advanced summary:hover { color: #2271b1; }
	</style>

	<div class="ca-meta">
		<!-- Valores -->
		<section class="ca-meta-section">
			<h2><?php esc_html_e( 'Valores', 'casa-aberta' ); ?> <span style="color:#d63638;font-weight:400;">·</span> <span style="font-weight:400;color:#757575;font-size:12px;text-transform:none;letter-spacing:0;"><?php esc_html_e( 'Preencha pelo menos um', 'casa-aberta' ); ?></span></h2>
			<div class="ca-meta-row cols-2">
				<div class="ca-meta-field">
					<label for="casa_aberta_price_display"><?php esc_html_e( 'Preço de venda', 'casa-aberta' ); ?></label>
					<div class="ca-currency-wrap">
						<span class="ca-currency-prefix">R$</span>
						<input type="text" inputmode="numeric" data-currency-display data-currency-target="casa_aberta_price" id="casa_aberta_price_display" placeholder="<?php esc_attr_e( '680.000', 'casa-aberta' ); ?>" />
					</div>
					<input type="hidden" name="casa_aberta_price" id="casa_aberta_price" value="<?php echo esc_attr( $m['price'] ); ?>" />
					<span class="hint"><?php esc_html_e( 'Deixe em branco se for só pra alugar.', 'casa-aberta' ); ?></span>
				</div>
				<div class="ca-meta-field">
					<label for="casa_aberta_rent_display"><?php esc_html_e( 'Aluguel mensal', 'casa-aberta' ); ?></label>
					<div class="ca-currency-wrap">
						<span class="ca-currency-prefix">R$</span>
						<input type="text" inputmode="numeric" data-currency-display data-currency-target="casa_aberta_rent" id="casa_aberta_rent_display" placeholder="<?php esc_attr_e( '2.400', 'casa-aberta' ); ?>" />
						<span class="ca-currency-suffix">/mês</span>
					</div>
					<input type="hidden" name="casa_aberta_rent" id="casa_aberta_rent" value="<?php echo esc_attr( $m['rent'] ); ?>" />
					<span class="hint"><?php esc_html_e( 'Deixe em branco se for só venda.', 'casa-aberta' ); ?></span>
				</div>
			</div>
		</section>

		<!-- Especificações -->
		<section class="ca-meta-section">
			<h2><?php esc_html_e( 'Especificações', 'casa-aberta' ); ?></h2>
			<div class="ca-meta-row cols-4">
				<div class="ca-meta-field">
					<label for="casa_aberta_bedrooms"><?php esc_html_e( 'Quartos', 'casa-aberta' ); ?></label>
					<input type="number" min="0" step="1" name="casa_aberta_bedrooms" id="casa_aberta_bedrooms" value="<?php echo esc_attr( $m['bedrooms'] ); ?>" />
				</div>
				<div class="ca-meta-field">
					<label for="casa_aberta_bathrooms"><?php esc_html_e( 'Banheiros', 'casa-aberta' ); ?></label>
					<input type="number" min="0" step="1" name="casa_aberta_bathrooms" id="casa_aberta_bathrooms" value="<?php echo esc_attr( $m['bathrooms'] ); ?>" />
				</div>
				<div class="ca-meta-field">
					<label for="casa_aberta_parking"><?php esc_html_e( 'Vagas', 'casa-aberta' ); ?></label>
					<input type="number" min="0" step="1" name="casa_aberta_parking" id="casa_aberta_parking" value="<?php echo esc_attr( $m['parking'] ); ?>" />
				</div>
				<div class="ca-meta-field">
					<label for="casa_aberta_area"><?php esc_html_e( 'Área útil (m²)', 'casa-aberta' ); ?></label>
					<input type="number" min="0" step="1" name="casa_aberta_area" id="casa_aberta_area" value="<?php echo esc_attr( $m['area'] ); ?>" />
				</div>
			</div>
		</section>

		<!-- Características -->
		<section class="ca-meta-section">
			<h2><?php esc_html_e( 'Características', 'casa-aberta' ); ?></h2>
			<div class="ca-meta-field">
				<label for="casa_aberta_features"><?php esc_html_e( 'Lista de características', 'casa-aberta' ); ?></label>
				<textarea name="casa_aberta_features" id="casa_aberta_features" placeholder="<?php esc_attr_e( 'Uma por linha. Ex:&#10;Garagem coberta&#10;Quintal grande&#10;Suíte master', 'casa-aberta' ); ?>"><?php echo esc_textarea( $m['features'] ); ?></textarea>
				<span class="hint"><?php esc_html_e( 'Uma característica por linha. Aparecem em "Características" na página do imóvel.', 'casa-aberta' ); ?></span>
			</div>
		</section>

		<!-- Galeria -->
		<section class="ca-meta-section">
			<h2><?php esc_html_e( 'Galeria', 'casa-aberta' ); ?></h2>
			<input type="hidden" name="casa_aberta_gallery_ids" id="casa_aberta_gallery_ids" value="<?php echo esc_attr( $m['gallery_ids'] ); ?>" />
			<div>
				<button type="button" class="button button-primary" id="casa_aberta_gallery_pick">
					<?php esc_html_e( 'Adicionar fotos', 'casa-aberta' ); ?>
				</button>
				<button type="button" class="button" id="casa_aberta_gallery_clear">
					<?php esc_html_e( 'Limpar galeria', 'casa-aberta' ); ?>
				</button>
				<span class="hint" style="display:block;margin-top:6px;"><?php esc_html_e( 'Defina também uma "Imagem destacada" no painel à direita — ela é a capa do card.', 'casa-aberta' ); ?></span>
			</div>
			<div class="ca-meta-gallery-preview" id="casa_aberta_gallery_preview"></div>
		</section>

		<!-- Localização -->
		<section class="ca-meta-section">
			<h2><?php esc_html_e( 'Localização', 'casa-aberta' ); ?></h2>
			<div class="ca-meta-field" style="margin-bottom:12px;">
				<label for="casa_aberta_address"><?php esc_html_e( 'Endereço (exibido no detalhe)', 'casa-aberta' ); ?></label>
				<input type="text" name="casa_aberta_address" id="casa_aberta_address" value="<?php echo esc_attr( $m['address'] ); ?>" placeholder="<?php esc_attr_e( 'Ex: Rua XV de Novembro, 412', 'casa-aberta' ); ?>" />
				<div class="ca-address-actions">
					<button type="button" class="button button-small" id="casa_aberta_address_to_geo"><?php esc_html_e( '↓ Usar este endereço para localizar no mapa', 'casa-aberta' ); ?></button>
				</div>
			</div>
			<div class="ca-meta-geo">
				<input type="text" id="casa_aberta_geo_search" placeholder="<?php esc_attr_e( 'Buscar endereço no mapa…', 'casa-aberta' ); ?>" />
				<button type="button" class="button" id="casa_aberta_geo_btn"><?php esc_html_e( 'Buscar', 'casa-aberta' ); ?></button>
			</div>
			<div id="casa_aberta_admin_map" class="ca-meta-map"></div>
			<p class="hint" style="margin-top:8px;"><?php esc_html_e( 'Arraste o pino no mapa ou clique no local exato. As coordenadas são salvas automaticamente.', 'casa-aberta' ); ?></p>
			<input type="hidden" name="casa_aberta_lat" id="casa_aberta_lat" value="<?php echo esc_attr( $m['lat'] ); ?>" />
			<input type="hidden" name="casa_aberta_lng" id="casa_aberta_lng" value="<?php echo esc_attr( $m['lng'] ); ?>" />
		</section>

		<!-- Avançado -->
		<section class="ca-meta-section">
			<details class="ca-meta-advanced">
				<summary><?php esc_html_e( 'Avançado', 'casa-aberta' ); ?></summary>
				<div class="ca-meta-row cols-2">
					<div class="ca-meta-field">
						<label for="casa_aberta_code"><?php esc_html_e( 'Código de referência', 'casa-aberta' ); ?></label>
						<input type="text" name="casa_aberta_code" id="casa_aberta_code" value="<?php echo esc_attr( $m['code'] ); ?>" placeholder="<?php esc_attr_e( 'Auto-gerado ao salvar se vazio', 'casa-aberta' ); ?>" />
						<span class="hint"><?php esc_html_e( 'Aparece no detalhe e nas mensagens do WhatsApp.', 'casa-aberta' ); ?></span>
					</div>
					<div class="ca-meta-field">
						<label for="casa_aberta_map_label"><?php esc_html_e( 'Rótulo do pin no mapa', 'casa-aberta' ); ?></label>
						<input type="text" name="casa_aberta_map_label" id="casa_aberta_map_label" value="<?php echo esc_attr( $m['map_label'] ); ?>" placeholder="<?php esc_attr_e( 'Padrão: nome do bairro', 'casa-aberta' ); ?>" />
						<span class="hint"><?php esc_html_e( 'Texto que aparece dentro do pino dourado no mapa do detalhe.', 'casa-aberta' ); ?></span>
					</div>
				</div>
			</details>
		</section>
	</div>
	<?php
}

function casa_aberta_save_meta( $post_id ) {
	if ( ! isset( $_POST['casa_aberta_meta_nonce'] ) ) return;
	if ( ! wp_verify_nonce( $_POST['casa_aberta_meta_nonce'], 'casa_aberta_save_meta' ) ) return;
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
	if ( ! current_user_can( 'edit_post', $post_id ) ) return;
	if ( 'imovel' !== get_post_type( $post_id ) ) return;

	foreach ( casa_aberta_imovel_fields() as $key => $cfg ) {
		$input = 'casa_aberta_' . $key;
		if ( ! isset( $_POST[ $input ] ) ) continue;
		$raw = wp_unslash( $_POST[ $input ] );
		if ( 'textarea' === $cfg['type'] ) {
			$val = sanitize_textarea_field( $raw );
		} elseif ( 'number' === $cfg['type'] ) {
			// Number vazio/não-numérico → remove a meta (evita virar 0 em meta_query NUMERIC).
			if ( $raw === '' || ! is_numeric( $raw ) ) {
				delete_post_meta( $post_id, '_casa_aberta_' . $key );
				continue;
			}
			$val = (float) $raw;
		} else {
			$val = sanitize_text_field( $raw );
		}
		update_post_meta( $post_id, '_casa_aberta_' . $key, $val );
	}

	// Auto-gera código de referência se vazio.
	if ( empty( get_post_meta( $post_id, '_casa_aberta_code', true ) ) ) {
		$code = 'IM-' . strtoupper( substr( base_convert( time(), 10, 36 ), -5 ) . wp_generate_password( 3, false ) );
		update_post_meta( $post_id, '_casa_aberta_code', $code );
	}

	// Se há galeria mas não há featured image, usa a primeira da galeria.
	$gallery_ids = array_filter( array_map( 'absint', explode( ',', (string) get_post_meta( $post_id, '_casa_aberta_gallery_ids', true ) ) ) );
	if ( ! empty( $gallery_ids ) && ! has_post_thumbnail( $post_id ) ) {
		set_post_thumbnail( $post_id, $gallery_ids[0] );
	}

	// Notice transient se preço E aluguel vazios.
	$price = get_post_meta( $post_id, '_casa_aberta_price', true );
	$rent  = get_post_meta( $post_id, '_casa_aberta_rent', true );
	if ( empty( $price ) && empty( $rent ) ) {
		set_transient( 'casa_aberta_price_notice_' . $post_id, 1, 30 );
	} else {
		delete_transient( 'casa_aberta_price_notice_' . $post_id );
	}
}
add_action( 'save_post', 'casa_aberta_save_meta' );

/**
 * Notice de aviso quando preço E aluguel estão vazios.
 */
function casa_aberta_admin_notices() {
	global $post;
	if ( ! $post || $post->post_type !== 'imovel' ) return;
	if ( get_transient( 'casa_aberta_price_notice_' . $post->ID ) ) {
		echo '<div class="notice notice-warning is-dismissible"><p><strong>' . esc_html__( 'Atenção:', 'casa-aberta' ) . '</strong> ' . esc_html__( 'Este imóvel não tem preço de venda nem valor de aluguel preenchido. O card vai mostrar valor em branco.', 'casa-aberta' ) . '</p></div>';
	}
}
add_action( 'admin_notices', 'casa_aberta_admin_notices' );

/**
 * Expõe os meta fields no REST API pra busca live da nav.
 */
function casa_aberta_register_rest_meta() {
	$fields = array(
		'price'     => 'number',
		'rent'      => 'number',
		'area'      => 'number',
		'bedrooms'  => 'integer',
		'bathrooms' => 'integer',
		'parking'   => 'integer',
	);
	foreach ( $fields as $key => $type ) {
		register_post_meta( 'imovel', '_casa_aberta_' . $key, array(
			'show_in_rest'  => true,
			'single'        => true,
			'type'          => $type,
			'auth_callback' => function () { return current_user_can( 'edit_posts' ); },
		) );
	}
}
add_action( 'init', 'casa_aberta_register_rest_meta' );

/**
 * Enqueue do JS do admin (mapa + media picker).
 */
function casa_aberta_admin_assets( $hook ) {
	global $post_type;
	if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) return;
	if ( 'imovel' !== $post_type ) return;

	wp_enqueue_media();

	wp_enqueue_style( 'casa-aberta-admin-leaflet', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', array(), '1.9.4' );
	wp_enqueue_script( 'casa-aberta-admin-leaflet', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', array(), '1.9.4', true );

	wp_enqueue_script(
		'casa-aberta-admin',
		CASA_ABERTA_URI . '/assets/js/admin.js',
		array( 'jquery', 'casa-aberta-admin-leaflet' ),
		casa_aberta_asset_version( 'assets/js/admin.js' ),
		true
	);

	wp_localize_script( 'casa-aberta-admin', 'CasaAbertaAdmin', array(
		'mapDefault' => array(
			'lat' => (float) casa_aberta_opt( 'map_lat' ),
			'lng' => (float) casa_aberta_opt( 'map_lng' ),
		),
		'restUrl' => esc_url_raw( rest_url() ),
		'i18n' => array(
			'pickFromLibrary' => __( 'Adicionar fotos à galeria', 'casa-aberta' ),
			'noResults'       => __( 'Nenhum endereço encontrado.', 'casa-aberta' ),
			'removeImage'     => __( 'Remover', 'casa-aberta' ),
		),
	) );
}
add_action( 'admin_enqueue_scripts', 'casa_aberta_admin_assets' );

/**
 * Colunas extras no list view.
 */
function casa_aberta_imovel_columns( $columns ) {
	$new = array();
	foreach ( $columns as $key => $label ) {
		$new[ $key ] = $label;
		if ( 'title' === $key ) {
			$new['ca_thumb'] = __( 'Foto', 'casa-aberta' );
			$new['ca_price'] = __( 'Preço', 'casa-aberta' );
		}
	}
	return $new;
}
add_filter( 'manage_imovel_posts_columns', 'casa_aberta_imovel_columns' );

function casa_aberta_imovel_column_data( $col, $post_id ) {
	if ( 'ca_thumb' === $col ) {
		if ( has_post_thumbnail( $post_id ) ) {
			echo get_the_post_thumbnail( $post_id, array( 60, 45 ) );
		}
	} elseif ( 'ca_price' === $col ) {
		$price = get_post_meta( $post_id, '_casa_aberta_price', true );
		$rent  = get_post_meta( $post_id, '_casa_aberta_rent', true );
		if ( $price ) echo esc_html( casa_aberta_fmt_brl( $price ) );
		if ( $rent )  echo '<br /><small>' . esc_html( casa_aberta_fmt_brl( $rent ) ) . '/mês</small>';
	}
}
add_action( 'manage_imovel_posts_custom_column', 'casa_aberta_imovel_column_data', 10, 2 );
