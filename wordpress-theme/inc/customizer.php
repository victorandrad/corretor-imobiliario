<?php
/**
 * Customizer: dados de contato, cores, intro, FAB.
 *
 * @package CasaAberta
 */

if ( ! defined( 'ABSPATH' ) ) exit;

function casa_aberta_customizer( $wp_customize ) {
	$wp_customize->get_setting( 'blogname' )->transport        = 'postMessage';
	$wp_customize->get_setting( 'blogdescription' )->transport = 'postMessage';

	$panel = 'casa_aberta_panel';
	$wp_customize->add_panel( $panel, array(
		'title'    => __( 'Casa Aberta', 'casa-aberta' ),
		'priority' => 20,
	) );

	// === Identidade / contato ============================================
	$wp_customize->add_section( 'casa_aberta_identity', array(
		'title' => __( 'Identidade & contato', 'casa-aberta' ),
		'panel' => $panel,
	) );

	$wp_customize->add_setting( 'casa_aberta_agent_photo', array(
		'default'           => '',
		'sanitize_callback' => 'esc_url_raw',
	) );
	$wp_customize->add_control( new WP_Customize_Image_Control( $wp_customize, 'casa_aberta_agent_photo', array(
		'label'       => __( 'Foto do corretor (aparece no aside do imóvel)', 'casa-aberta' ),
		'description' => __( 'Quadrada, mínimo 200×200px.', 'casa-aberta' ),
		'section'     => 'casa_aberta_identity',
	) ) );

	$fields = array(
		'agent_name'    => __( 'Nome do corretor / imobiliária', 'casa-aberta' ),
		'creci'         => __( 'CRECI (texto completo, ex: CRECI 000.000-F)', 'casa-aberta' ),
		'city'          => __( 'Cidade', 'casa-aberta' ),
		'state'         => __( 'Estado (UF)', 'casa-aberta' ),
		'region'        => __( 'Região atendida', 'casa-aberta' ),
		'phone_display' => __( 'Telefone (display)', 'casa-aberta' ),
		'whatsapp_number' => __( 'WhatsApp (apenas dígitos, com DDI e DDD — ex: 5511999999999)', 'casa-aberta' ),
		'email'         => __( 'E-mail', 'casa-aberta' ),
		'address_line'  => __( 'Endereço do escritório', 'casa-aberta' ),
		'district'      => __( 'Bairro do escritório', 'casa-aberta' ),
		'postal_code'   => __( 'CEP', 'casa-aberta' ),
		'office_hours'  => __( 'Horário de atendimento', 'casa-aberta' ),
		'map_lat'       => __( 'Latitude padrão do mapa', 'casa-aberta' ),
		'map_lng'       => __( 'Longitude padrão do mapa', 'casa-aberta' ),
	);
	foreach ( $fields as $key => $label ) {
		$wp_customize->add_setting( "casa_aberta_{$key}", array(
			'default'           => casa_aberta_opt( $key ),
			'sanitize_callback' => 'sanitize_text_field',
			'transport'         => 'refresh',
		) );
		$wp_customize->add_control( "casa_aberta_{$key}", array(
			'label'   => $label,
			'section' => 'casa_aberta_identity',
			'type'    => 'text',
		) );
	}

	// === Hero (home) =====================================================
	$wp_customize->add_section( 'casa_aberta_hero', array(
		'title' => __( 'Home — Hero', 'casa-aberta' ),
		'panel' => $panel,
	) );

	$hero_fields = array(
		'hero_eyebrow_left'   => array( 'label' => __( 'Eyebrow esquerdo (ex: Corretor independente)', 'casa-aberta' ), 'type' => 'text' ),
		'hero_eyebrow_right'  => array( 'label' => __( 'Eyebrow direito (ex: Salto · SP)', 'casa-aberta' ),             'type' => 'text' ),
		'hero_title_top'      => array( 'label' => __( 'Título — primeira linha', 'casa-aberta' ),                       'type' => 'text' ),
		'hero_title_bottom'   => array( 'label' => __( 'Título — segunda linha (antes do destaque)', 'casa-aberta' ),    'type' => 'text' ),
		'hero_title_em'       => array( 'label' => __( 'Título — palavra destacada (dourado, itálico)', 'casa-aberta' ), 'type' => 'text' ),
		'hero_lede'           => array( 'label' => __( 'Lede (parágrafo curto)', 'casa-aberta' ),                        'type' => 'textarea' ),
		'hero_cta_primary'    => array( 'label' => __( 'CTA primário', 'casa-aberta' ),                                  'type' => 'text' ),
		'hero_cta_secondary'  => array( 'label' => __( 'CTA secundário', 'casa-aberta' ),                                'type' => 'text' ),
	);
	foreach ( $hero_fields as $key => $cfg ) {
		$wp_customize->add_setting( "casa_aberta_{$key}", array(
			'default'           => casa_aberta_opt( $key ),
			'sanitize_callback' => $cfg['type'] === 'textarea' ? 'sanitize_textarea_field' : 'sanitize_text_field',
		) );
		$wp_customize->add_control( "casa_aberta_{$key}", array(
			'label'   => $cfg['label'],
			'section' => 'casa_aberta_hero',
			'type'    => $cfg['type'],
		) );
	}

	// === Stats (3 slots) =================================================
	$wp_customize->add_section( 'casa_aberta_stats', array(
		'title' => __( 'Home — Stats', 'casa-aberta' ),
		'panel' => $panel,
	) );
	for ( $i = 1; $i <= 3; $i++ ) {
		foreach ( array( 'value' => __( 'Stat %d — valor', 'casa-aberta' ), 'label' => __( 'Stat %d — rótulo', 'casa-aberta' ) ) as $sub => $label ) {
			$key = "stat_{$i}_{$sub}";
			$wp_customize->add_setting( "casa_aberta_{$key}", array(
				'default'           => casa_aberta_opt( $key ),
				'sanitize_callback' => 'sanitize_text_field',
			) );
			$wp_customize->add_control( "casa_aberta_{$key}", array(
				'label'   => sprintf( $label, $i ),
				'section' => 'casa_aberta_stats',
				'type'    => 'text',
			) );
		}
	}

	// === Sobre ===========================================================
	$wp_customize->add_section( 'casa_aberta_about', array(
		'title' => __( 'Home — Sobre', 'casa-aberta' ),
		'panel' => $panel,
	) );

	$wp_customize->add_setting( 'casa_aberta_about_kicker', array(
		'default'           => casa_aberta_opt( 'about_kicker' ),
		'sanitize_callback' => 'sanitize_text_field',
	) );
	$wp_customize->add_control( 'casa_aberta_about_kicker', array(
		'label'   => __( 'Sobrescrito (ex: "Atendimento")', 'casa-aberta' ),
		'section' => 'casa_aberta_about',
		'type'    => 'text',
	) );

	$wp_customize->add_setting( 'casa_aberta_about_title', array(
		'default'           => casa_aberta_opt( 'about_title' ),
		'sanitize_callback' => 'sanitize_textarea_field',
	) );
	$wp_customize->add_control( 'casa_aberta_about_title', array(
		'label'       => __( 'Título (use quebra de linha para a segunda linha)', 'casa-aberta' ),
		'section'     => 'casa_aberta_about',
		'type'        => 'textarea',
	) );

	$wp_customize->add_setting( 'casa_aberta_about_title_em', array(
		'default'           => casa_aberta_opt( 'about_title_em' ),
		'sanitize_callback' => 'sanitize_text_field',
	) );
	$wp_customize->add_control( 'casa_aberta_about_title_em', array(
		'label'   => __( 'Título — palavra destacada (dourado)', 'casa-aberta' ),
		'section' => 'casa_aberta_about',
		'type'    => 'text',
	) );

	$wp_customize->add_setting( 'casa_aberta_about_body', array(
		'default'           => casa_aberta_opt( 'about_body' ),
		'sanitize_callback' => 'wp_kses_post',
	) );
	$wp_customize->add_control( 'casa_aberta_about_body', array(
		'label'       => __( 'Parágrafos (separe parágrafos com linha em branco)', 'casa-aberta' ),
		'section'     => 'casa_aberta_about',
		'type'        => 'textarea',
	) );

	$wp_customize->add_setting( 'casa_aberta_about_photo', array(
		'default'           => '',
		'sanitize_callback' => 'esc_url_raw',
	) );
	$wp_customize->add_control( new WP_Customize_Image_Control( $wp_customize, 'casa_aberta_about_photo', array(
		'label'   => __( 'Foto do corretor na seção Sobre', 'casa-aberta' ),
		'section' => 'casa_aberta_about',
	) ) );

	$wp_customize->add_setting( 'casa_aberta_about_photo_tag', array(
		'default'           => casa_aberta_opt( 'about_photo_tag' ),
		'sanitize_callback' => 'sanitize_text_field',
	) );
	$wp_customize->add_control( 'casa_aberta_about_photo_tag', array(
		'label'   => __( 'Etiqueta sobre a foto (ex: "Atendendo desde 2013")', 'casa-aberta' ),
		'section' => 'casa_aberta_about',
		'type'    => 'text',
	) );

	// 4 pares dt/dd na lista do Sobre.
	for ( $i = 1; $i <= 4; $i++ ) {
		$wp_customize->add_setting( "casa_aberta_about_dl_{$i}_dt", array(
			'default'           => casa_aberta_opt( "about_dl_{$i}_dt" ),
			'sanitize_callback' => 'sanitize_text_field',
		) );
		$wp_customize->add_control( "casa_aberta_about_dl_{$i}_dt", array(
			'label'   => sprintf( __( 'Lista — item %d — rótulo (dt)', 'casa-aberta' ), $i ),
			'section' => 'casa_aberta_about',
			'type'    => 'text',
		) );
		$wp_customize->add_setting( "casa_aberta_about_dl_{$i}_dd", array(
			'default'           => casa_aberta_opt( "about_dl_{$i}_dd" ),
			'sanitize_callback' => 'sanitize_text_field',
		) );
		$wp_customize->add_control( "casa_aberta_about_dl_{$i}_dd", array(
			'label'   => sprintf( __( 'Lista — item %d — valor (dd)', 'casa-aberta' ), $i ),
			'section' => 'casa_aberta_about',
			'type'    => 'text',
		) );
	}

	// === Depoimentos (3 slots) ==========================================
	$wp_customize->add_section( 'casa_aberta_testis', array(
		'title' => __( 'Home — Depoimentos', 'casa-aberta' ),
		'panel' => $panel,
	) );
	for ( $i = 1; $i <= 3; $i++ ) {
		$wp_customize->add_setting( "casa_aberta_testi_{$i}_quote", array(
			'default'           => casa_aberta_opt( "testi_{$i}_quote" ),
			'sanitize_callback' => 'sanitize_textarea_field',
		) );
		$wp_customize->add_control( "casa_aberta_testi_{$i}_quote", array(
			'label'   => sprintf( __( 'Depoimento %d — frase', 'casa-aberta' ), $i ),
			'section' => 'casa_aberta_testis',
			'type'    => 'textarea',
		) );
		$wp_customize->add_setting( "casa_aberta_testi_{$i}_name", array(
			'default'           => casa_aberta_opt( "testi_{$i}_name" ),
			'sanitize_callback' => 'sanitize_text_field',
		) );
		$wp_customize->add_control( "casa_aberta_testi_{$i}_name", array(
			'label'   => sprintf( __( 'Depoimento %d — nome', 'casa-aberta' ), $i ),
			'section' => 'casa_aberta_testis',
			'type'    => 'text',
		) );
		$wp_customize->add_setting( "casa_aberta_testi_{$i}_role", array(
			'default'           => casa_aberta_opt( "testi_{$i}_role" ),
			'sanitize_callback' => 'sanitize_text_field',
		) );
		$wp_customize->add_control( "casa_aberta_testi_{$i}_role", array(
			'label'   => sprintf( __( 'Depoimento %d — papel/relação', 'casa-aberta' ), $i ),
			'section' => 'casa_aberta_testis',
			'type'    => 'text',
		) );
		$wp_customize->add_setting( "casa_aberta_testi_{$i}_photo", array(
			'default'           => '',
			'sanitize_callback' => 'esc_url_raw',
		) );
		$wp_customize->add_control( new WP_Customize_Image_Control( $wp_customize, "casa_aberta_testi_{$i}_photo", array(
			'label'   => sprintf( __( 'Depoimento %d — foto', 'casa-aberta' ), $i ),
			'section' => 'casa_aberta_testis',
		) ) );
	}

	// === Cores ===========================================================
	$wp_customize->add_section( 'casa_aberta_colors', array(
		'title' => __( 'Paleta', 'casa-aberta' ),
		'panel' => $panel,
	) );

	$colors = array(
		'color_ink'     => __( 'Texto principal (ink)', 'casa-aberta' ),
		'color_clay'    => __( 'Acento dourado', 'casa-aberta' ),
		'color_paper'   => __( 'Fundo claro', 'casa-aberta' ),
		'color_paper_2' => __( 'Fundo alternado', 'casa-aberta' ),
	);
	foreach ( $colors as $key => $label ) {
		$wp_customize->add_setting( "casa_aberta_{$key}", array(
			'default'           => casa_aberta_opt( $key ),
			'sanitize_callback' => 'sanitize_hex_color',
			'transport'         => 'refresh',
		) );
		$wp_customize->add_control( new WP_Customize_Color_Control( $wp_customize, "casa_aberta_{$key}", array(
			'label'   => $label,
			'section' => 'casa_aberta_colors',
		) ) );
	}

	// === Splash de abertura ==============================================
	$wp_customize->add_section( 'casa_aberta_intro', array(
		'title' => __( 'Home — Splash de abertura', 'casa-aberta' ),
		'panel' => $panel,
	) );

	$wp_customize->add_setting( 'casa_aberta_enable_intro', array(
		'default'           => 1,
		'sanitize_callback' => 'casa_aberta_sanitize_checkbox',
	) );
	$wp_customize->add_control( 'casa_aberta_enable_intro', array(
		'label'       => __( 'Mostrar splash de abertura', 'casa-aberta' ),
		'description' => __( 'Aparece uma vez por sessão (lembrado via sessionStorage). Desativa em /imoveis/[slug] automaticamente.', 'casa-aberta' ),
		'section'     => 'casa_aberta_intro',
		'type'        => 'checkbox',
	) );

	$wp_customize->add_setting( 'casa_aberta_intro_marker', array(
		'default'           => casa_aberta_opt( 'intro_marker' ),
		'sanitize_callback' => 'sanitize_text_field',
	) );
	$wp_customize->add_control( 'casa_aberta_intro_marker', array(
		'label'   => __( 'Marker do topo (entre pontos dourados)', 'casa-aberta' ),
		'section' => 'casa_aberta_intro',
		'type'    => 'text',
	) );

	$wp_customize->add_setting( 'casa_aberta_intro_tagline_em', array(
		'default'           => casa_aberta_opt( 'intro_tagline_em' ),
		'sanitize_callback' => 'sanitize_text_field',
	) );
	$wp_customize->add_control( 'casa_aberta_intro_tagline_em', array(
		'label'   => __( 'Tagline — destaque em itálico dourado', 'casa-aberta' ),
		'section' => 'casa_aberta_intro',
		'type'    => 'text',
	) );

	$wp_customize->add_setting( 'casa_aberta_intro_tagline_after', array(
		'default'           => casa_aberta_opt( 'intro_tagline_after' ),
		'sanitize_callback' => 'sanitize_text_field',
	) );
	$wp_customize->add_control( 'casa_aberta_intro_tagline_after', array(
		'label'       => __( 'Tagline — texto depois do destaque', 'casa-aberta' ),
		'description' => __( 'Ex: "em Salto e região". Deixe vazio se não quiser.', 'casa-aberta' ),
		'section'     => 'casa_aberta_intro',
		'type'        => 'text',
	) );

	$wp_customize->add_setting( 'casa_aberta_intro_show_foot', array(
		'default'           => 1,
		'sanitize_callback' => 'casa_aberta_sanitize_checkbox',
	) );
	$wp_customize->add_control( 'casa_aberta_intro_show_foot', array(
		'label'   => __( 'Mostrar linha do CRECI · cidade no rodapé', 'casa-aberta' ),
		'section' => 'casa_aberta_intro',
		'type'    => 'checkbox',
	) );

	// === Comportamento ===================================================
	$wp_customize->add_section( 'casa_aberta_behavior', array(
		'title' => __( 'Comportamento', 'casa-aberta' ),
		'panel' => $panel,
	) );

	$wp_customize->add_setting( 'casa_aberta_enable_wapp_fab', array(
		'default'           => 1,
		'sanitize_callback' => 'casa_aberta_sanitize_checkbox',
	) );
	$wp_customize->add_control( 'casa_aberta_enable_wapp_fab', array(
		'label'   => __( 'Mostrar botão flutuante de WhatsApp', 'casa-aberta' ),
		'section' => 'casa_aberta_behavior',
		'type'    => 'checkbox',
	) );

	$wp_customize->add_setting( 'casa_aberta_wapp_fab_message', array(
		'default'           => casa_aberta_opt( 'wapp_fab_message' ),
		'sanitize_callback' => 'sanitize_textarea_field',
	) );
	$wp_customize->add_control( 'casa_aberta_wapp_fab_message', array(
		'label'   => __( 'Mensagem padrão ao clicar no WhatsApp', 'casa-aberta' ),
		'section' => 'casa_aberta_behavior',
		'type'    => 'textarea',
	) );
}
add_action( 'customize_register', 'casa_aberta_customizer' );

function casa_aberta_sanitize_checkbox( $input ) {
	return ( isset( $input ) && '1' == $input ? 1 : 0 );
}
