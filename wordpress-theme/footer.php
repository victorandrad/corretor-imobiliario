<?php
/**
 * Footer
 *
 * @package CasaAberta
 */
?>
</main><!-- #primary -->

<section class="contact" id="contact">
	<div class="wrap">
		<div>
			<span class="section-num"><?php esc_html_e( 'Conversar', 'casa-aberta' ); ?></span>
			<h2><?php
				printf(
					/* translators: %s wrapped in <em> */
					esc_html__( 'Vamos tomar um %s?', 'casa-aberta' ),
					'<em>' . esc_html__( 'café', 'casa-aberta' ) . '</em>'
				);
			?></h2>
		</div>
		<div class="contact-grid">
			<form class="contact-form" action="<?php echo esc_url( casa_aberta_whatsapp_url() ); ?>" method="get" target="_blank" rel="noopener" data-casa-aberta-contact>
				<label>
					<span class="lab"><?php esc_html_e( 'Nome', 'casa-aberta' ); ?></span>
					<input name="ca_name" placeholder="<?php esc_attr_e( 'Como te chamo?', 'casa-aberta' ); ?>" autocomplete="name" />
				</label>
				<label>
					<span class="lab"><?php esc_html_e( 'Telefone / WhatsApp', 'casa-aberta' ); ?></span>
					<input name="ca_phone" placeholder="(11) 9 0000-0000" autocomplete="tel" inputmode="tel" />
				</label>
				<label>
					<span class="lab"><?php esc_html_e( 'Sobre o que', 'casa-aberta' ); ?></span>
					<select name="ca_topic">
						<option><?php esc_html_e( 'Quero comprar', 'casa-aberta' ); ?></option>
						<option><?php esc_html_e( 'Quero alugar', 'casa-aberta' ); ?></option>
						<option><?php esc_html_e( 'Quero anunciar meu imóvel', 'casa-aberta' ); ?></option>
						<option><?php esc_html_e( 'Avaliação de imóvel', 'casa-aberta' ); ?></option>
					</select>
				</label>
				<label>
					<span class="lab"><?php esc_html_e( 'Mensagem', 'casa-aberta' ); ?></span>
					<textarea name="ca_msg"></textarea>
				</label>
				<button class="btn-wapp" type="submit">
					<i class="fa-brands fa-whatsapp"></i> <?php esc_html_e( 'Enviar mensagem', 'casa-aberta' ); ?>
				</button>
			</form>
			<div class="contact-side">
				<div class="contact-card">
					<span class="lab"><?php esc_html_e( 'WhatsApp direto', 'casa-aberta' ); ?></span>
					<div class="v"><?php echo esc_html( casa_aberta_opt( 'phone_display' ) ); ?></div>
					<div class="meta"><?php echo esc_html( casa_aberta_opt( 'office_hours' ) ); ?></div>
				</div>
				<div class="contact-card">
					<span class="lab"><?php esc_html_e( 'Escritório', 'casa-aberta' ); ?></span>
					<div class="v" style="font-size:22px;"><?php echo esc_html( casa_aberta_opt( 'address_line' ) ); ?></div>
					<div class="meta"><?php echo esc_html( casa_aberta_opt( 'district' ) . ' · ' . casa_aberta_opt( 'city' ) . ' · ' . casa_aberta_opt( 'state' ) . ' · ' . casa_aberta_opt( 'postal_code' ) ); ?></div>
				</div>
				<div class="contact-card">
					<span class="lab"><?php esc_html_e( 'E-mail', 'casa-aberta' ); ?></span>
					<div class="v" style="font-size:22px;"><?php echo esc_html( casa_aberta_opt( 'email' ) ); ?></div>
					<div class="meta"><?php esc_html_e( 'Resposta no mesmo dia útil', 'casa-aberta' ); ?></div>
				</div>
			</div>
		</div>
		<div class="foot">
			<span>© <?php echo esc_html( date_i18n( 'Y' ) ); ?> <?php echo esc_html( casa_aberta_opt( 'agent_name' ) ); ?> · <?php echo esc_html( casa_aberta_opt( 'creci' ) ); ?></span>
			<span><?php esc_html_e( 'Site por Casa Aberta', 'casa-aberta' ); ?></span>
		</div>
	</div>
</section>

<?php casa_aberta_render_wapp_fab(); ?>

<?php wp_footer(); ?>
</body>
</html>
