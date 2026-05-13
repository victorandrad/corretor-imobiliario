<?php
/**
 * CPT imovel + taxonomias.
 *
 * @package CasaAberta
 */

if ( ! defined( 'ABSPATH' ) ) exit;

function casa_aberta_register_cpt_imovel() {
	$labels = array(
		'name'                  => _x( 'Imóveis', 'post type general name', 'casa-aberta' ),
		'singular_name'         => _x( 'Imóvel', 'post type singular name', 'casa-aberta' ),
		'menu_name'             => _x( 'Imóveis', 'admin menu', 'casa-aberta' ),
		'name_admin_bar'        => _x( 'Imóvel', 'add new on admin bar', 'casa-aberta' ),
		'add_new'               => __( 'Adicionar novo', 'casa-aberta' ),
		'add_new_item'          => __( 'Adicionar novo imóvel', 'casa-aberta' ),
		'new_item'              => __( 'Novo imóvel', 'casa-aberta' ),
		'edit_item'             => __( 'Editar imóvel', 'casa-aberta' ),
		'view_item'             => __( 'Ver imóvel', 'casa-aberta' ),
		'all_items'             => __( 'Todos os imóveis', 'casa-aberta' ),
		'search_items'          => __( 'Buscar imóveis', 'casa-aberta' ),
		'not_found'             => __( 'Nenhum imóvel encontrado.', 'casa-aberta' ),
		'not_found_in_trash'    => __( 'Nenhum imóvel na lixeira.', 'casa-aberta' ),
		'featured_image'        => __( 'Foto de capa', 'casa-aberta' ),
		'set_featured_image'    => __( 'Definir foto de capa', 'casa-aberta' ),
		'remove_featured_image' => __( 'Remover foto de capa', 'casa-aberta' ),
		'use_featured_image'    => __( 'Usar como foto de capa', 'casa-aberta' ),
	);

	register_post_type( 'imovel', array(
		'labels'             => $labels,
		'public'             => true,
		'has_archive'        => 'imoveis',
		'rewrite'            => array( 'slug' => 'imoveis', 'with_front' => false ),
		'menu_icon'          => 'dashicons-admin-home',
		'menu_position'      => 5,
		'show_in_rest'       => true,
		'supports'           => array( 'title', 'editor', 'thumbnail', 'excerpt', 'revisions' ),
		'taxonomies'         => array( 'tipo_imovel', 'bairro', 'transacao' ),
	) );

	register_taxonomy( 'tipo_imovel', 'imovel', array(
		'label'             => __( 'Tipo', 'casa-aberta' ),
		'labels'            => array(
			'singular_name' => __( 'Tipo', 'casa-aberta' ),
			'all_items'     => __( 'Todos os tipos', 'casa-aberta' ),
			'edit_item'     => __( 'Editar tipo', 'casa-aberta' ),
			'add_new_item'  => __( 'Adicionar tipo', 'casa-aberta' ),
		),
		'hierarchical'      => true,
		'show_admin_column' => true,
		'show_in_rest'      => true,
		'rewrite'           => array( 'slug' => 'tipo' ),
		'meta_box_cb'       => 'casa_aberta_render_single_select_tax_box',
	) );

	register_taxonomy( 'bairro', 'imovel', array(
		'label'             => __( 'Bairro', 'casa-aberta' ),
		'labels'            => array(
			'singular_name' => __( 'Bairro', 'casa-aberta' ),
			'all_items'     => __( 'Todos os bairros', 'casa-aberta' ),
			'edit_item'     => __( 'Editar bairro', 'casa-aberta' ),
			'add_new_item'  => __( 'Adicionar bairro', 'casa-aberta' ),
		),
		'hierarchical'      => true,
		'show_admin_column' => true,
		'show_in_rest'      => true,
		'rewrite'           => array( 'slug' => 'bairro' ),
		'meta_box_cb'       => 'casa_aberta_render_single_select_tax_box',
	) );

	register_taxonomy( 'transacao', 'imovel', array(
		'label'             => __( 'Transação', 'casa-aberta' ),
		'labels'            => array(
			'singular_name' => __( 'Transação', 'casa-aberta' ),
			'all_items'     => __( 'Todas as transações', 'casa-aberta' ),
			'edit_item'     => __( 'Editar transação', 'casa-aberta' ),
			'add_new_item'  => __( 'Adicionar transação', 'casa-aberta' ),
		),
		'hierarchical'      => true,
		'show_admin_column' => true,
		'show_in_rest'      => true,
		'rewrite'           => array( 'slug' => 'transacao' ),
	) );
}
add_action( 'init', 'casa_aberta_register_cpt_imovel' );

/**
 * Renderiza um <select> single-choice no metabox da taxonomia.
 *
 * O `name="tax_input[TAX][]"` com array (`[]`) faz o WP saber que é taxonomia.
 * Como o select não tem `multiple`, posta só 1 valor — `array_filter` no save do
 * core do WP remove o "0" (Selecionar) se for o caso, limpando a relação.
 */
function casa_aberta_render_single_select_tax_box( $post, $box ) {
	$taxonomy = isset( $box['args']['taxonomy'] ) ? $box['args']['taxonomy'] : '';
	if ( ! $taxonomy ) return;
	$terms      = get_terms( array( 'taxonomy' => $taxonomy, 'hide_empty' => false ) );
	$current    = wp_get_object_terms( $post->ID, $taxonomy, array( 'fields' => 'ids' ) );
	$current_id = ! empty( $current ) && ! is_wp_error( $current ) ? (int) $current[0] : 0;
	$tax_obj    = get_taxonomy( $taxonomy );
	?>
	<div class="casa-aberta-tax-select">
		<select name="tax_input[<?php echo esc_attr( $taxonomy ); ?>][]" style="width:100%;max-width:100%;">
			<option value="0">— <?php esc_html_e( 'Selecionar', 'casa-aberta' ); ?> —</option>
			<?php foreach ( $terms as $t ) : ?>
				<option value="<?php echo (int) $t->term_id; ?>" <?php selected( $t->term_id, $current_id ); ?>>
					<?php echo esc_html( $t->name ); ?>
				</option>
			<?php endforeach; ?>
		</select>
		<p style="margin:8px 0 0;font-size:12px;">
			<a href="<?php echo esc_url( admin_url( 'edit-tags.php?taxonomy=' . $taxonomy . '&post_type=imovel' ) ); ?>">
				<?php
				/* translators: %s: taxonomy singular name */
				printf( esc_html__( 'Adicionar/gerenciar %s →', 'casa-aberta' ), esc_html( $tax_obj ? strtolower( $tax_obj->labels->name ) : $taxonomy ) );
				?>
			</a>
		</p>
	</div>
	<?php
}

/**
 * Força Classic Editor pro CPT imovel.
 * Motivo: Gutenberg ignora meta_box_cb das taxonomias e renderiza checkbox-list
 * hierárquico fixo no sidebar. Pro single-select funcionar, usamos Classic.
 */
function casa_aberta_force_classic_editor( $use, $post_type ) {
	if ( $post_type === 'imovel' ) return false;
	return $use;
}
add_filter( 'use_block_editor_for_post_type', 'casa_aberta_force_classic_editor', 10, 2 );

/**
 * Renderiza o campo de imagem do bairro (compartilhado entre Add e Edit forms).
 */
function casa_aberta_bairro_image_field_inner( $img = '' ) {
	$src = '';
	if ( $img ) {
		$src = is_numeric( $img ) ? wp_get_attachment_image_url( $img, 'medium' ) : $img;
	}
	?>
	<div class="ca-term-image-field">
		<input type="hidden" name="casa_aberta_bairro_img" id="casa_aberta_bairro_img" value="<?php echo esc_attr( $img ); ?>" />
		<div class="ca-term-preview <?php echo $src ? 'has-image' : ''; ?>">
			<?php if ( $src ) : ?>
				<img src="<?php echo esc_url( $src ); ?>" alt="" />
			<?php else : ?>
				<span class="ca-term-empty"><i class="dashicons dashicons-format-image"></i><br><?php esc_html_e( 'Nenhuma imagem selecionada', 'casa-aberta' ); ?></span>
			<?php endif; ?>
		</div>
		<div class="ca-term-actions">
			<button type="button" class="button button-primary" data-action="pick"><?php esc_html_e( 'Adicionar imagem', 'casa-aberta' ); ?></button>
			<button type="button" class="button" data-action="remove"<?php echo $src ? '' : ' hidden'; ?>><?php esc_html_e( 'Remover', 'casa-aberta' ); ?></button>
		</div>
	</div>
	<?php
}

function casa_aberta_bairro_field_styles() {
	?>
	<style>
		.ca-term-image-field { max-width: 360px; }
		.ca-term-preview {
			width: 100%; aspect-ratio: 4 / 3;
			border: 2px dashed #c3c4c7; border-radius: 4px;
			background: #f6f7f7;
			display: flex; align-items: center; justify-content: center;
			overflow: hidden;
			color: #8c8f94; font-size: 13px; text-align: center;
			margin-bottom: 10px;
			transition: border-color .15s;
		}
		.ca-term-preview:hover { border-color: #8c8f94; }
		.ca-term-preview.has-image { border-style: solid; border-color: #C8A23A; padding: 0; background: transparent; }
		.ca-term-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
		.ca-term-preview .ca-term-empty .dashicons { font-size: 32px; width: 32px; height: 32px; color: #c3c4c7; }
		.ca-term-actions { display: flex; gap: 8px; flex-wrap: wrap; }
		.ca-term-note-hint { color: #757575; font-size: 12px; margin-top: 4px; }
	</style>
	<?php
}

/**
 * Form: novo bairro (sidebar em /wp-admin/edit-tags.php?taxonomy=bairro).
 */
function casa_aberta_bairro_add_form() {
	casa_aberta_bairro_field_styles();
	?>
	<div class="form-field">
		<label><?php esc_html_e( 'Imagem do bairro', 'casa-aberta' ); ?></label>
		<?php casa_aberta_bairro_image_field_inner( '' ); ?>
		<p class="description"><?php esc_html_e( 'Aparece na seção "Bairros" da home. Ideal: 1200×800px (4:3).', 'casa-aberta' ); ?></p>
	</div>
	<div class="form-field">
		<label for="casa_aberta_bairro_note"><?php esc_html_e( 'Nota', 'casa-aberta' ); ?></label>
		<input type="text" name="casa_aberta_bairro_note" id="casa_aberta_bairro_note" value="" placeholder="<?php esc_attr_e( 'Ex: Centro histórico · comércio e serviços', 'casa-aberta' ); ?>" />
		<p class="description"><?php esc_html_e( 'Texto curto que aparece junto da contagem de imóveis no card.', 'casa-aberta' ); ?></p>
	</div>
	<?php
}
add_action( 'bairro_add_form_fields', 'casa_aberta_bairro_add_form' );

/**
 * Form: editar bairro (página dedicada /wp-admin/term.php?taxonomy=bairro).
 */
function casa_aberta_bairro_edit_form( $term ) {
	$img  = get_term_meta( $term->term_id, 'casa_aberta_bairro_img',  true );
	$note = get_term_meta( $term->term_id, 'casa_aberta_bairro_note', true );
	casa_aberta_bairro_field_styles();
	?>
	<tr class="form-field">
		<th scope="row"><label><?php esc_html_e( 'Imagem do bairro', 'casa-aberta' ); ?></label></th>
		<td>
			<?php casa_aberta_bairro_image_field_inner( $img ); ?>
			<p class="description"><?php esc_html_e( 'Aparece na seção "Bairros" da home. Ideal: 1200×800px (4:3).', 'casa-aberta' ); ?></p>
		</td>
	</tr>
	<tr class="form-field">
		<th scope="row"><label for="casa_aberta_bairro_note"><?php esc_html_e( 'Nota', 'casa-aberta' ); ?></label></th>
		<td>
			<input type="text" name="casa_aberta_bairro_note" id="casa_aberta_bairro_note" value="<?php echo esc_attr( $note ); ?>" placeholder="<?php esc_attr_e( 'Ex: Centro histórico · comércio e serviços', 'casa-aberta' ); ?>" style="width:60%;max-width:360px;" />
			<p class="description"><?php esc_html_e( 'Texto curto que aparece junto da contagem de imóveis no card.', 'casa-aberta' ); ?></p>
		</td>
	</tr>
	<?php
}
add_action( 'bairro_edit_form_fields', 'casa_aberta_bairro_edit_form' );

function casa_aberta_bairro_save( $term_id ) {
	if ( isset( $_POST['casa_aberta_bairro_img'] ) ) {
		update_term_meta( $term_id, 'casa_aberta_bairro_img', esc_url_raw( wp_unslash( $_POST['casa_aberta_bairro_img'] ) ) );
	}
	if ( isset( $_POST['casa_aberta_bairro_note'] ) ) {
		update_term_meta( $term_id, 'casa_aberta_bairro_note', sanitize_text_field( wp_unslash( $_POST['casa_aberta_bairro_note'] ) ) );
	}
}
add_action( 'created_bairro', 'casa_aberta_bairro_save' );
add_action( 'edited_bairro',  'casa_aberta_bairro_save' );

/**
 * Enqueue media picker no edit de termo bairro.
 */
function casa_aberta_bairro_admin_js( $hook ) {
	if ( ! in_array( $hook, array( 'term.php', 'edit-tags.php' ), true ) ) return;
	$taxonomy = isset( $_GET['taxonomy'] ) ? sanitize_key( wp_unslash( $_GET['taxonomy'] ) ) : '';
	if ( $taxonomy !== 'bairro' ) return;
	wp_enqueue_media();
	wp_add_inline_script( 'jquery-core', "
		jQuery(function(\$){
			document.querySelectorAll('.ca-term-image-field').forEach(function (field) {
				var input    = field.querySelector('input[type=\"hidden\"]');
				var preview  = field.querySelector('.ca-term-preview');
				var pickBtn  = field.querySelector('[data-action=\"pick\"]');
				var rmBtn    = field.querySelector('[data-action=\"remove\"]');
				if (!input || !preview || !pickBtn) return;

				function render(url) {
					if (url) {
						preview.innerHTML = '<img src=\"' + url + '\" alt=\"\" />';
						preview.classList.add('has-image');
						if (rmBtn) rmBtn.hidden = false;
					} else {
						preview.innerHTML = '<span class=\"ca-term-empty\"><i class=\"dashicons dashicons-format-image\"></i><br>Nenhuma imagem selecionada</span>';
						preview.classList.remove('has-image');
						if (rmBtn) rmBtn.hidden = true;
					}
				}

				pickBtn.addEventListener('click', function (e) {
					e.preventDefault();
					var frame = wp.media({
						title: 'Escolher imagem do bairro',
						button: { text: 'Continuar para o corte' },
						multiple: false,
						library: { type: 'image' }
					});
					frame.on('select', function () {
						var model = frame.state().get('selection').first();
						function doCrop(url) {
							if (typeof window.casaAbertaCrop === 'function') {
								window.casaAbertaCrop(url, 4/3, { maxWidth: 1600, maxHeight: 1200, quality: 0.9 }).then(function (result) {
									input.value = result.url;
									render(result.thumb || result.url);
								}).catch(function (err) {
									if (err && err.message !== 'cancelled') console.error(err);
								});
							} else {
								input.value = url;
								render(url);
							}
						}
						// Garante URL carregada (imagens pré-existentes podem ter modelo parcial).
						if (model.get('url')) {
							doCrop(model.get('url'));
						} else {
							model.fetch().done(function () { doCrop(model.get('url')); });
						}
					});
					frame.open();
				});

				if (rmBtn) {
					rmBtn.addEventListener('click', function (e) {
						e.preventDefault();
						input.value = '';
						render('');
					});
				}
			});
		});
	" );
}
add_action( 'admin_enqueue_scripts', 'casa_aberta_bairro_admin_js' );

/**
 * Helper: dados completos do bairro pra renderização.
 */
function casa_aberta_bairro_data( $term ) {
	$img_raw = get_term_meta( $term->term_id, 'casa_aberta_bairro_img', true );
	$img     = '';
	if ( $img_raw ) {
		$img = is_numeric( $img_raw ) ? wp_get_attachment_image_url( $img_raw, 'casa-aberta-card' ) : $img_raw;
	}
	return array(
		'name'     => $term->name,
		'slug'     => $term->slug,
		'count'    => (int) $term->count,
		'image'    => $img,
		'note'     => get_term_meta( $term->term_id, 'casa_aberta_bairro_note', true ),
		'url'      => add_query_arg( 'bairro', $term->slug, get_post_type_archive_link( 'imovel' ) ),
	);
}

/**
 * Cria termos padrão na ativação do tema.
 */
function casa_aberta_seed_terms() {
	$types = array( 'Casa', 'Apartamento', 'Sobrado', 'Cobertura', 'Studio', 'Terreno', 'Comercial', 'Chácara' );
	foreach ( $types as $t ) {
		if ( ! term_exists( $t, 'tipo_imovel' ) ) {
			wp_insert_term( $t, 'tipo_imovel' );
		}
	}
	$transactions = array( 'Venda' => 'venda', 'Aluguel' => 'aluguel' );
	foreach ( $transactions as $name => $slug ) {
		if ( ! term_exists( $name, 'transacao' ) ) {
			wp_insert_term( $name, 'transacao', array( 'slug' => $slug ) );
		}
	}
	flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'casa_aberta_seed_terms' );

/**
 * Flush rewrites on theme deactivation too.
 */
function casa_aberta_flush_on_deactivate() {
	flush_rewrite_rules();
}
add_action( 'switch_theme', 'casa_aberta_flush_on_deactivate' );
