/* Casa Aberta — Customizer image crop hooks
 * Intercepta mudanças em settings de imagem do Customizer e abre o modal
 * de crop antes de aplicar o valor final.
 */
(function () {
	'use strict';
	if (typeof wp === 'undefined' || !wp.customize) return;

	// setting_id → { aspect, maxWidth, maxHeight }
	var settings = {
		'casa_aberta_about_photo':   { aspect: 4 / 3, maxWidth: 1600, maxHeight: 1200 }, // about-photo card
		'casa_aberta_agent_photo':   { aspect: 1,     maxWidth: 400,  maxHeight: 400  }, // who-av (44px round)
		'casa_aberta_testi_1_photo': { aspect: 1,     maxWidth: 400,  maxHeight: 400  }, // testi-av
		'casa_aberta_testi_2_photo': { aspect: 1,     maxWidth: 400,  maxHeight: 400  },
		'casa_aberta_testi_3_photo': { aspect: 1,     maxWidth: 400,  maxHeight: 400  },
	};

	var lastCropped = {};  // setting_id → url já cropado (evita loop)

	Object.keys(settings).forEach(function (settingId) {
		wp.customize(settingId, function (setting) {
			setting.bind(function (newValue) {
				if (!newValue) { lastCropped[settingId] = ''; return; }
				if (newValue === lastCropped[settingId]) return;
				if (typeof window.casaAbertaCrop !== 'function') return;

				var s = settings[settingId];
				window.casaAbertaCrop(newValue, s.aspect, {
					maxWidth:  s.maxWidth,
					maxHeight: s.maxHeight,
					quality:   0.9,
				}).then(function (result) {
					lastCropped[settingId] = result.url;
					setting.set(result.url);
				}).catch(function () {
					// Cancelou: rollback pro último valor cropado (ou vazio).
					setting.set(lastCropped[settingId] || '');
				});
			});
		});
	});
})();
