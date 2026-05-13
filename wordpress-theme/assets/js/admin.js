/* Casa Aberta — admin.js
 * Meta box do imóvel:
 *  - Mapa Leaflet com pin arrastável (lat/lng escondidos)
 *  - Busca Nominatim
 *  - Galeria via media library com preview, drag-reorder, remoção, badge "Capa"
 *  - Máscara de moeda BRL (display formatado + hidden raw number)
 *  - Botão "Usar endereço como busca"
 */
(function ($) {
	'use strict';
	var cfg = window.CasaAbertaAdmin || {};

	// ── Mapa Leaflet ────────────────────────────────────────────────────────
	function initMap() {
		var el = document.getElementById('casa_aberta_admin_map');
		if (!el || typeof window.L === 'undefined') return;

		var latInput = document.getElementById('casa_aberta_lat');
		var lngInput = document.getElementById('casa_aberta_lng');

		var lat = parseFloat(latInput && latInput.value) || cfg.mapDefault.lat || -23.2;
		var lng = parseFloat(lngInput && lngInput.value) || cfg.mapDefault.lng || -47.3;

		var map = window.L.map(el, { attributionControl: false }).setView([lat, lng], 15);
		window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

		var marker = window.L.marker([lat, lng], { draggable: true }).addTo(map);
		function update(ll) {
			if (latInput) latInput.value = ll.lat.toFixed(6);
			if (lngInput) lngInput.value = ll.lng.toFixed(6);
		}
		marker.on('dragend', function (e) { update(e.target.getLatLng()); });
		map.on('click', function (e) { marker.setLatLng(e.latlng); update(e.latlng); });

		setTimeout(function () { map.invalidateSize(); }, 300);

		// Nominatim search.
		var search = document.getElementById('casa_aberta_geo_search');
		var btn    = document.getElementById('casa_aberta_geo_btn');
		function geocode() {
			var q = search && search.value;
			if (!q) return;
			fetch('https://nominatim.openstreetmap.org/search?countrycodes=br&format=json&limit=1&q=' + encodeURIComponent(q))
				.then(function (r) { return r.json(); })
				.then(function (data) {
					if (!data || !data.length) { alert(cfg.i18n.noResults); return; }
					var item = data[0];
					var p = [parseFloat(item.lat), parseFloat(item.lon)];
					map.setView(p, 16);
					marker.setLatLng(p);
					update({ lat: p[0], lng: p[1] });
				})
				.catch(function () { alert(cfg.i18n.noResults); });
		}
		if (btn)    btn.addEventListener('click', geocode);
		if (search) search.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); geocode(); } });

		// "Usar endereço como busca" — copia o endereço pro search e dispara.
		var copyBtn = document.getElementById('casa_aberta_address_to_geo');
		var addrInput = document.getElementById('casa_aberta_address');
		if (copyBtn && addrInput && search) {
			copyBtn.addEventListener('click', function () {
				var v = (addrInput.value || '').trim();
				if (!v) { alert('Preencha o endereço acima primeiro.'); return; }
				// Adiciona cidade/estado pra precisão.
				var bairroLabel = '';
				var bairroSelect = document.querySelector('input[name="tax_input[bairro][]"]:checked');
				search.value = v;
				geocode();
			});
		}
	}

	// ── Galeria ─────────────────────────────────────────────────────────────
	function getIds() {
		var input = document.getElementById('casa_aberta_gallery_ids');
		if (!input || !input.value.trim()) return [];
		return input.value.split(',').map(function (s) { return parseInt(s, 10); }).filter(Boolean);
	}
	function setIds(ids) {
		var input = document.getElementById('casa_aberta_gallery_ids');
		if (input) input.value = ids.join(',');
		renderPreview();
	}

	function renderPreview() {
		var preview = document.getElementById('casa_aberta_gallery_preview');
		if (!preview) return;
		var ids = getIds();
		if (!ids.length) {
			preview.innerHTML = '<div class="ca-meta-gallery-empty">Nenhuma foto na galeria. Clique em "Adicionar fotos" para começar.</div>';
			return;
		}
		// Carrega URLs via REST.
		var url = cfg.restUrl + 'wp/v2/media?include=' + ids.join(',') + '&per_page=' + ids.length;
		fetch(url, { credentials: 'same-origin' })
			.then(function (r) { return r.json(); })
			.then(function (items) {
				if (!Array.isArray(items)) return;
				var byId = {};
				items.forEach(function (it) { byId[it.id] = it; });
				preview.innerHTML = ids.map(function (id, i) {
					var it = byId[id];
					if (!it) return '';
					var src = (it.media_details && it.media_details.sizes && (it.media_details.sizes.thumbnail || it.media_details.sizes.medium));
					src = src ? src.source_url : it.source_url;
					return '<div class="ca-thumb' + (i === 0 ? ' is-cover' : '') + '" draggable="true" data-id="' + id + '" data-idx="' + i + '">' +
						'<img src="' + src + '" alt="" />' +
						(i === 0 ? '<span class="ca-thumb-cover">Capa</span>' : '') +
						'<button type="button" class="ca-thumb-rm" data-id="' + id + '" title="' + (cfg.i18n.removeImage || 'Remover') + '">×</button>' +
						'</div>';
				}).join('');
				bindDragReorder();
			});
	}

	// Drag & drop reordering (HTML5 nativo).
	function bindDragReorder() {
		var preview = document.getElementById('casa_aberta_gallery_preview');
		if (!preview) return;
		var dragSrc = null;

		preview.querySelectorAll('.ca-thumb').forEach(function (el) {
			el.addEventListener('dragstart', function (e) {
				dragSrc = el;
				el.classList.add('is-dragging');
				if (e.dataTransfer) {
					e.dataTransfer.effectAllowed = 'move';
					e.dataTransfer.setData('text/plain', el.getAttribute('data-id'));
				}
			});
			el.addEventListener('dragend', function () {
				el.classList.remove('is-dragging');
				preview.querySelectorAll('.is-over').forEach(function (n) { n.classList.remove('is-over'); });
			});
			el.addEventListener('dragover', function (e) {
				if (!dragSrc || dragSrc === el) return;
				e.preventDefault();
				if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
				preview.querySelectorAll('.is-over').forEach(function (n) { n.classList.remove('is-over'); });
				el.classList.add('is-over');
			});
			el.addEventListener('dragleave', function () { el.classList.remove('is-over'); });
			el.addEventListener('drop', function (e) {
				e.preventDefault();
				el.classList.remove('is-over');
				if (!dragSrc || dragSrc === el) return;
				// Reordena via swap de IDs.
				var ids = getIds();
				var fromId = parseInt(dragSrc.getAttribute('data-id'), 10);
				var toId   = parseInt(el.getAttribute('data-id'), 10);
				var fromIdx = ids.indexOf(fromId);
				var toIdx   = ids.indexOf(toId);
				if (fromIdx < 0 || toIdx < 0) return;
				ids.splice(fromIdx, 1);
				ids.splice(toIdx, 0, fromId);
				setIds(ids);
			});
		});
	}

	function bindGallery() {
		var pickBtn  = document.getElementById('casa_aberta_gallery_pick');
		var clearBtn = document.getElementById('casa_aberta_gallery_clear');
		var preview  = document.getElementById('casa_aberta_gallery_preview');

		if (pickBtn) {
			pickBtn.addEventListener('click', function (e) {
				e.preventDefault();
				var frame = wp.media({
					title: cfg.i18n.pickFromLibrary,
					multiple: 'add',
					library: { type: 'image' },
				});
				frame.on('select', function () {
					var models = frame.state().get('selection').models.slice();
					var existing = getIds();
					var toAdd = models.filter(function (m) { return existing.indexOf(m.id) === -1; });

					if (typeof window.casaAbertaCrop !== 'function' || !toAdd.length) {
						setIds(existing.concat(toAdd.map(function (m) { return m.id; })));
						return;
					}

					// Garante que cada attachment tenha URL carregada antes do crop.
					Promise.all(toAdd.map(function (m) {
						return new Promise(function (resolve) {
							if (m.get('url')) { resolve(m.toJSON()); return; }
							m.fetch().done(function () { resolve(m.toJSON()); });
						});
					})).then(function (atts) {
						cropQueue(atts, 4/3, function (croppedIds) {
							setIds(existing.concat(croppedIds));
						});
					});
				});
				frame.on('open', function () {
					var sel = frame.state().get('selection');
					var existing = getIds();
					existing.forEach(function (id) {
						var att = wp.media.attachment(id);
						att.fetch();
						sel.add([att]);
					});
				});
				frame.open();
			});
		}

		function cropQueue(attachments, aspect, onDone) {
			var results = [];
			function next(i) {
				if (i >= attachments.length) { onDone(results); return; }
				var att = attachments[i];
				var postIdInput = document.getElementById('post_ID');
				var postId = postIdInput ? parseInt(postIdInput.value, 10) || 0 : 0;
				// Galeria do imóvel: 4:3, 1600×1200 (cabe nas sizes registradas).
				window.casaAbertaCrop(att.url, aspect, {
					parentPostId: postId,
					maxWidth: 1600,
					maxHeight: 1200,
					quality: 0.9,
				}).then(function (r) {
					if (r && r.id) results.push(r.id);
					next(i + 1);
				}).catch(function () {
					next(i + 1);
				});
			}
			next(0);
		}

		if (clearBtn) {
			clearBtn.addEventListener('click', function (e) {
				e.preventDefault();
				if (!confirm('Remover todas as fotos da galeria?')) return;
				setIds([]);
			});
		}

		if (preview) {
			preview.addEventListener('click', function (e) {
				var btn = e.target.closest('.ca-thumb-rm');
				if (!btn) return;
				e.preventDefault();
				e.stopPropagation();
				var id = parseInt(btn.getAttribute('data-id'), 10);
				setIds(getIds().filter(function (x) { return x !== id; }));
			});
		}
	}

	// ── Currency mask (BRL) ─────────────────────────────────────────────────
	function initCurrency() {
		document.querySelectorAll('[data-currency-display]').forEach(function (display) {
			var targetId = display.getAttribute('data-currency-target');
			var hidden = document.getElementById(targetId);
			if (!hidden) return;

			function format(num) {
				if (!num || isNaN(num)) return '';
				return Number(num).toLocaleString('pt-BR', { maximumFractionDigits: 0 });
			}

			// Init: lê valor do hidden e formata pro display.
			display.value = format(hidden.value);

			display.addEventListener('input', function () {
				// Strip non-digits, atualiza hidden + reformata display.
				var raw = display.value.replace(/\D/g, '');
				hidden.value = raw;
				var caretEnd = display.selectionEnd;
				var beforeLen = display.value.length;
				display.value = format(raw);
				// Tenta manter cursor próximo do fim (formatado).
				var diff = display.value.length - beforeLen;
				try { display.setSelectionRange(caretEnd + diff, caretEnd + diff); } catch (e) {}
			});
		});
	}

	// ── Hook na "Imagem destacada" do sidebar (featured image) ──────────────
	function hookFeaturedImage() {
		if (!window.wp || !wp.media || !wp.media.featuredImage) return;
		if (wp.media.featuredImage._casaAbertaPatched) return;
		wp.media.featuredImage._casaAbertaPatched = true;

		var orig = wp.media.featuredImage.set;
		wp.media.featuredImage.set = function (id) {
			// id = -1 → remover featured. Sem URL → passa direto.
			if (!id || id === -1) { return orig.call(wp.media.featuredImage, id); }
			if (typeof window.casaAbertaCrop !== 'function') {
				return orig.call(wp.media.featuredImage, id);
			}
			var attachment = wp.media.attachment(id);
			attachment.fetch().done(function () {
				var url = attachment.get('url');
				if (!url) { orig.call(wp.media.featuredImage, id); return; }
				window.casaAbertaCrop(url, 4 / 3, {
					maxWidth: 1600,
					maxHeight: 1200,
					quality: 0.9,
				}).then(function (result) {
					orig.call(wp.media.featuredImage, result.id || id);
				}).catch(function () {
					// Cancelado: aplica o original sem crop.
					orig.call(wp.media.featuredImage, id);
				});
			});
		};
	}

	$(function () {
		initMap();
		bindGallery();
		renderPreview();
		initCurrency();
		hookFeaturedImage();
	});
})(jQuery);
