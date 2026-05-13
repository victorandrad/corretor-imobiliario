/* Casa Aberta — admin crop modal
 * Expõe: window.casaAbertaCrop(imageUrl, aspectRatio, parentPostId?)
 *   → Promise<{ id: number, url: string, thumb: string }>
 *
 * Abre overlay modal com CropperJS. Ao "Aplicar", converte para JPEG e
 * salva como novo attachment via wp_ajax_casa_aberta_save_cropped.
 *
 * O original na biblioteca de mídia é preservado.
 */
(function (window, document) {
	'use strict';

	var cfg = window.CasaAbertaCrop || {};
	if (!cfg.ajaxUrl || !cfg.nonce) return;

	injectStyles();

	/**
	 * casaAbertaCrop(imageUrl, aspectRatio, options?)
	 *   imageUrl: string
	 *   aspectRatio: number (ex: 4/3, 1/1, 16/9)
	 *   options: {
	 *     parentPostId?: number,
	 *     maxWidth?:  number  // tamanho alvo do output (default 1600)
	 *     maxHeight?: number  // (default 1200)
	 *     quality?:   number  // JPEG quality 0-1 (default 0.9)
	 *   }
	 */
	window.casaAbertaCrop = function (imageUrl, aspectRatio, options) {
		aspectRatio = aspectRatio || (4 / 3);
		options = options || {};
		// Aceita 3o parâmetro como number (postId) por retrocompat.
		if (typeof options === 'number') options = { parentPostId: options };
		var opts = {
			parentPostId: options.parentPostId || 0,
			maxWidth:     options.maxWidth     || 1600,
			maxHeight:    options.maxHeight    || 1200,
			quality:      typeof options.quality === 'number' ? options.quality : 0.9,
		};
		return new Promise(function (resolve, reject) {
			if (typeof window.Cropper === 'undefined') {
				console.warn('CropperJS não carregado — devolvendo URL original sem crop.');
				resolve({ id: null, url: imageUrl, thumb: imageUrl });
				return;
			}
			openModal(imageUrl, aspectRatio, opts, resolve, reject);
		});
	};

	function openModal(imageUrl, aspectRatio, opts, resolve, reject) {
		var overlay = document.createElement('div');
		overlay.className = 'ca-crop-overlay';
		overlay.innerHTML =
			'<div class="ca-crop-modal" role="dialog" aria-modal="true">' +
				'<div class="ca-crop-header">' +
					'<h3>' + (cfg.i18n.title || 'Ajuste o enquadramento') + '</h3>' +
					'<button type="button" class="ca-crop-close" aria-label="Fechar">&times;</button>' +
				'</div>' +
				'<div class="ca-crop-body">' +
					'<img class="ca-crop-img" alt="" crossorigin="anonymous" />' +
				'</div>' +
				'<div class="ca-crop-footer">' +
					'<span class="ca-crop-hint">' + (cfg.i18n.hint || '') + '</span>' +
					'<div class="ca-crop-actions">' +
						'<button type="button" class="button ca-crop-reset">' + (cfg.i18n.reset || 'Resetar') + '</button>' +
						'<button type="button" class="button ca-crop-cancel">' + (cfg.i18n.cancel || 'Cancelar') + '</button>' +
						'<button type="button" class="button button-primary ca-crop-apply">' + (cfg.i18n.apply || 'Aplicar') + '</button>' +
					'</div>' +
				'</div>' +
				'<div class="ca-crop-spinner" hidden>' + (cfg.i18n.loading || 'Salvando…') + '</div>' +
			'</div>';
		document.body.appendChild(overlay);
		document.body.style.overflow = 'hidden';

		var img      = overlay.querySelector('.ca-crop-img');
		var applyBtn = overlay.querySelector('.ca-crop-apply');
		var resetBtn = overlay.querySelector('.ca-crop-reset');
		var spinner  = overlay.querySelector('.ca-crop-spinner');
		var cropper;

		function cleanup() {
			if (cropper) try { cropper.destroy(); } catch (e) {}
			overlay.remove();
			document.body.style.overflow = '';
		}

		function cancel() {
			cleanup();
			reject(new Error('cancelled'));
		}

		overlay.querySelector('.ca-crop-cancel').addEventListener('click', cancel);
		overlay.querySelector('.ca-crop-close').addEventListener('click', cancel);
		overlay.addEventListener('click', function (e) {
			if (e.target === overlay) cancel();
		});

		// Load the image and init cropper.
		img.addEventListener('load', function () {
			cropper = new window.Cropper(img, {
				aspectRatio: aspectRatio,
				viewMode: 1,
				autoCropArea: 1,
				background: false,
				rotatable: false,
				scalable: false,
				zoomable: true,
				cropBoxResizable: true,
				movable: true,
				toggleDragModeOnDblclick: false,
			});
		});
		img.src = imageUrl;

		resetBtn.addEventListener('click', function () {
			if (cropper) cropper.reset();
		});

		applyBtn.addEventListener('click', function () {
			if (!cropper) return;
			var canvas = cropper.getCroppedCanvas({
				maxWidth: opts.maxWidth,
				maxHeight: opts.maxHeight,
				imageSmoothingQuality: 'high',
				fillColor: '#fff',
			});
			if (!canvas) {
				alert(cfg.i18n.error || 'Erro ao gerar o corte.');
				return;
			}
			applyBtn.disabled = true;
			resetBtn.disabled = true;
			spinner.removeAttribute('hidden');

			canvas.toBlob(function (blob) {
				if (!blob) {
					applyBtn.disabled = false;
					resetBtn.disabled = false;
					spinner.setAttribute('hidden', '');
					alert(cfg.i18n.error || 'Erro ao gerar o blob.');
					return;
				}
				var fd = new FormData();
				fd.append('action', 'casa_aberta_save_cropped');
				fd.append('nonce', cfg.nonce);
				fd.append('parent_id', String(opts.parentPostId || 0));
				fd.append('file', blob, 'crop-' + Date.now() + '.jpg');

				fetch(cfg.ajaxUrl, { method: 'POST', body: fd, credentials: 'same-origin' })
					.then(function (r) { return r.json(); })
					.then(function (data) {
						if (data && data.success && data.data && data.data.url) {
							cleanup();
							resolve(data.data);
						} else {
							throw new Error((data && data.data) || 'upload-failed');
						}
					})
					.catch(function (e) {
						applyBtn.disabled = false;
						resetBtn.disabled = false;
						spinner.setAttribute('hidden', '');
						console.error(e);
						alert(cfg.i18n.error || 'Erro ao salvar.');
					});
			}, 'image/jpeg', opts.quality);
		});

		// ESC fecha.
		document.addEventListener('keydown', function onKey(e) {
			if (e.key === 'Escape') {
				document.removeEventListener('keydown', onKey);
				cancel();
			}
		});
	}

	function injectStyles() {
		if (document.getElementById('ca-crop-styles')) return;
		var s = document.createElement('style');
		s.id = 'ca-crop-styles';
		s.textContent = [
			'.ca-crop-overlay{position:fixed;inset:0;background:rgba(20,20,15,0.7);z-index:160000;display:flex;align-items:center;justify-content:center;padding:24px;backdrop-filter:blur(2px);}',
			'.ca-crop-modal{background:#fff;border-radius:8px;width:100%;max-width:900px;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.35);position:relative;}',
			'.ca-crop-header{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #e0e0e0;}',
			'.ca-crop-header h3{margin:0;font-size:16px;font-weight:600;}',
			'.ca-crop-close{background:transparent;border:0;font-size:24px;line-height:1;color:#666;cursor:pointer;padding:4px 8px;border-radius:4px;}',
			'.ca-crop-close:hover{background:#f0f0f0;color:#000;}',
			'.ca-crop-body{flex:1;min-height:0;background:#1d2327;padding:0;}',
			'.ca-crop-body img.ca-crop-img{display:block;max-width:100%;max-height:60vh;}',
			'.ca-crop-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 20px;border-top:1px solid #e0e0e0;background:#f6f7f7;flex-wrap:wrap;}',
			'.ca-crop-hint{color:#757575;font-size:12px;flex:1;min-width:200px;}',
			'.ca-crop-actions{display:flex;gap:8px;}',
			'.ca-crop-spinner{position:absolute;inset:0;background:rgba(255,255,255,0.92);display:flex;align-items:center;justify-content:center;font-size:14px;color:#1d2327;font-weight:600;}',
			'@media (max-width: 600px){.ca-crop-modal{max-height:96vh;}.ca-crop-body img.ca-crop-img{max-height:48vh;}.ca-crop-footer{flex-direction:column;align-items:stretch;}.ca-crop-actions{justify-content:flex-end;}}',
		].join('\n');
		document.head.appendChild(s);
	}
})(window, document);
