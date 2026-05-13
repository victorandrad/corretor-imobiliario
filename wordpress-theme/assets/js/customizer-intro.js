/* Casa Aberta — Customizer intro preview controls
 * - Botão "Reproduzir splash" enviado pra iframe via postMessage
 * - Auto-replay quando qualquer setting da intro muda
 */
(function () {
	'use strict';
	if (typeof wp === 'undefined' || !wp.customize) return;

	function postReplay() {
		var preview = wp.customize.previewer;
		if (!preview) return;
		// Envia pra iframe via postMessage.
		var iframe = document.querySelector('#customize-preview iframe');
		if (iframe && iframe.contentWindow) {
			iframe.contentWindow.postMessage({ casaAbertaReplayIntro: true }, '*');
		}
	}

	// Auto-replay quando qualquer setting da intro muda.
	var introSettings = [
		'casa_aberta_enable_intro',
		'casa_aberta_intro_marker',
		'casa_aberta_intro_tagline_em',
		'casa_aberta_intro_tagline_after',
		'casa_aberta_intro_show_foot',
		'casa_aberta_agent_name',
		'casa_aberta_creci',
		'casa_aberta_city',
		'casa_aberta_state',
	];
	introSettings.forEach(function (id) {
		wp.customize(id, function (setting) {
			setting.bind(function () {
				// Espera o preview re-renderizar (refresh transport leva ~300ms).
				setTimeout(postReplay, 600);
			});
		});
	});

	// Injeta botão "Reproduzir splash" quando a seção da intro abre.
	wp.customize.section('casa_aberta_intro', function (section) {
		section.expanded.bind(function (isExpanded) {
			if (!isExpanded) return;
			if (document.getElementById('casa-aberta-intro-replay')) return;
			var container = section.container.find('.accordion-section-content');
			if (!container.length) return;
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.id = 'casa-aberta-intro-replay';
			btn.className = 'button';
			btn.textContent = '▶ Reproduzir splash novamente';
			btn.style.cssText = 'width:calc(100% - 24px);margin:12px;display:block;';
			btn.addEventListener('click', postReplay);
			container[0].insertBefore(btn, container[0].firstChild);
			// Toca uma vez ao abrir a seção.
			setTimeout(postReplay, 200);
		});
	});
})();
