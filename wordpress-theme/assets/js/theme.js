/* Casa Aberta — theme.js
 * - Intro splash (1ª visita)
 * - Lenis smooth scroll
 * - Search toggle (Comprar / Alugar / Ambos)
 * - Archive view switch (grid / map) + Leaflet
 * - Carousel do detalhe
 * - Detalhe map
 * - Contact form → WhatsApp deep link
 */
(function () {
	'use strict';
	var cfg = window.CasaAberta || {};

	// ── Intro splash ────────────────────────────────────────────────────────
	function initIntro() {
		var node = document.querySelector('[data-casa-aberta-intro]');
		if (!node) return;
		var isPreview = !!cfg.isCustomizePreview;

		function play() {
			node.classList.remove('is-leaving');
			node.style.display = '';
			document.body.classList.add('intro-locked');
			clearTimeout(node._fadeT); clearTimeout(node._endT);
			node._fadeT = setTimeout(function () { node.classList.add('is-leaving'); }, 5500);
			node._endT  = setTimeout(function () {
				if (isPreview) {
					// No customizer preview, mantém o nó pra próximo replay.
					node.style.display = 'none';
				} else {
					node.remove();
				}
				document.body.classList.remove('intro-locked');
			}, 6500);
		}

		if (isPreview) {
			// Sempre toca no Customizer, e expõe replay via postMessage.
			play();
			window.addEventListener('message', function (e) {
				if (e.data && e.data.casaAbertaReplayIntro) play();
			});
		} else {
			if (sessionStorage.getItem('casa_aberta_intro_seen')) { node.remove(); return; }
			sessionStorage.setItem('casa_aberta_intro_seen', '1');
			play();
		}
	}

	// ── Lenis smooth scroll ─────────────────────────────────────────────────
	function initLenis() {
		if (typeof window.Lenis !== 'function') return;
		var lenis = new window.Lenis({
			duration: 1.2,
			lerp: 0.085,
			easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
			smoothWheel: true
		});
		function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
		requestAnimationFrame(raf);
		window.__lenis = lenis;
	}

	// ── Home: search toggle (labels com radios escondidos) + range ─────────
	function initHomeSearch() {
		var form = document.querySelector('[data-home-search]');
		if (!form) return;

		var bounds = {};
		try { bounds = JSON.parse(form.getAttribute('data-bounds') || '{}'); } catch (e) {}

		var range      = form.querySelector('[data-home-range]');
		var rangeLabel = form.querySelector('[data-home-range-label]');
		var rangeField = form.querySelector('[data-home-range-field]');

		function currentTx() {
			var checked = form.querySelector('.search-toggle input[type="radio"]:checked');
			return checked ? checked.value : 'venda';
		}

		function updateLabel() {
			if (!range || !rangeLabel) return;
			var v   = parseFloat(range.value);
			var max = parseFloat(range.max);
			var tx  = currentTx();
			if (v >= max) {
				rangeLabel.textContent = 'Qualquer';
			} else {
				rangeLabel.textContent = fmtBRLShort(v) + (tx === 'aluguel' ? '/mês' : '');
			}
		}

		function applyBounds(tx) {
			if (!range) return;
			// Range sempre visível — em Comprar/Alugar usa bounds específicos;
			// em Ambos usa os bounds de venda (escala maior cobre os dois).
			var b = (tx === 'ambos') ? (bounds.venda || bounds.aluguel) : bounds[tx];
			if (!b) {
				if (rangeField) rangeField.style.display = 'none';
				range.disabled = true;
				return;
			}
			if (rangeField) rangeField.style.display = '';
			range.disabled = false;
			range.min   = b.min;
			range.max   = b.max;
			range.step  = b.step;
			range.value = b.max;  // default = "Qualquer"
			updateLabel();
		}

		// Toggle labels (Comprar / Alugar / Ambos) → sincroniza .is-on + atualiza range
		form.querySelectorAll('.search-toggle label').forEach(function (label) {
			var input = label.querySelector('input');
			if (!input) return;
			label.addEventListener('click', function () {
				setTimeout(function () {
					form.querySelectorAll('.search-toggle label').forEach(function (l) {
						var i = l.querySelector('input');
						l.classList.toggle('is-on', i && i.checked);
					});
					applyBounds(currentTx());
				}, 0);
			});
		});

		if (range) {
			range.addEventListener('input', updateLabel);
			applyBounds(currentTx());
		}
	}

	// ── Archive filters + view switch ───────────────────────────────────────
	function initArchive() {
		var form = document.getElementById('search-form');
		if (!form) return;

		// Submit com debounce pra range
		var submitTimer = null;
		function submitDebounced(ms) {
			clearTimeout(submitTimer);
			submitTimer = setTimeout(function () { form.submit(); }, ms || 0);
		}

		// Chips (checkbox e radio escondidos) → toggle .is-on no <label>
		form.querySelectorAll('.chip-row label.chip, .search-toggle label').forEach(function (label) {
			var input = label.querySelector('input');
			if (!input) return;
			label.addEventListener('click', function () {
				// Default behavior (toggle do checkbox) já roda; só sincronizamos a classe
				// e disparamos submit após o estado mudar.
				setTimeout(function () {
					label.classList.toggle('is-on', input.checked);
					// Radios: limpar siblings
					if (input.type === 'radio') {
						form.querySelectorAll('input[name="' + input.name + '"]').forEach(function (other) {
							var olabel = other.closest('label');
							if (olabel) olabel.classList.toggle('is-on', other.checked);
						});
					}
					submitDebounced(0);
				}, 0);
			});
		});

		// Price range: atualiza display + submit com debounce
		var slider = form.querySelector('[data-price-slider]');
		var display = form.querySelector('[data-price-display]');
		if (slider) {
			slider.addEventListener('input', function () {
				if (!display) return;
				var v = parseFloat(slider.value);
				var max = parseFloat(slider.max);
				var tx = slider.getAttribute('data-tx');
				if (v >= max) {
					display.textContent = 'Qualquer';
				} else {
					display.textContent = fmtBRLShort(v) + (tx === 'aluguel' ? '/mês' : '');
				}
				submitDebounced(450);
			});
		}

		// Sort select: copia pro hidden e submit
		var sortSelect = form.querySelector('[data-sort-select]');
		var sortInput  = form.querySelector('[data-sort-input]');
		if (sortSelect && sortInput) {
			sortSelect.addEventListener('change', function () {
				sortInput.value = sortSelect.value;
				submitDebounced(0);
			});
		}

		// View toggle: copia pro hidden e submit
		var viewInput = form.querySelector('[data-view-input]');
		form.querySelectorAll('[data-view-btn]').forEach(function (b) {
			b.addEventListener('click', function () {
				if (!viewInput) return;
				viewInput.value = b.getAttribute('data-view-btn');
				submitDebounced(0);
			});
		});

		// Mobile filters toggle
		var fToggle = form.querySelector('[data-filters-toggle]');
		var fLabel  = form.querySelector('[data-filters-label]');
		var fAside  = form.querySelector('[data-filters]');
		if (fToggle && fAside) {
			fToggle.addEventListener('click', function () {
				var open = !fAside.classList.contains('is-open');
				fAside.classList.toggle('is-open', open);
				fToggle.classList.toggle('is-open', open);
				if (fLabel) fLabel.textContent = open ? 'Ocultar filtros' : 'Filtros';
			});
		}

		// Map (caso view=map) — alinhado ao SearchMap.tsx
		var mapEl = document.querySelector('.search-map');
		if (mapEl && typeof window.L !== 'undefined' && typeof window.L.map === 'function') {
			var points = [];
			try { points = JSON.parse(mapEl.getAttribute('data-points') || '[]'); } catch (e) {}
			var center = (points[0]) ? [points[0].lat, points[0].lng]
				: [cfg.mapDefault.lat || -23.2, cfg.mapDefault.lng || -47.3];
			var map = window.L.map(mapEl, { attributionControl: false, scrollWheelZoom: false, zoomControl: true })
				.setView(center, cfg.mapDefault.zoom || 13);
			window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

			points.forEach(function (p) {
				var icon = window.L.divIcon({
					className: 'np-pin',
					html: '<div class="np-pin-dot">' + escapeHtml(p.price) + '</div><div class="np-pin-stem"></div>',
					iconSize: [90, 36],
					iconAnchor: [45, 36],
				});
				var gmaps = 'https://www.google.com/maps/search/?api=1&query=' + p.lat + ',' + p.lng;
				var dir   = 'https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lng;
				var specs = [];
				if (p.bedrooms) specs.push(p.bedrooms + ' dorm');
				if (p.area)     specs.push(p.area + ' m²');
				var popup =
					'<div class="np-popup">' +
					(p.cover ? '<img src="' + p.cover + '" alt="" class="np-popup-img" />' : '') +
					'<div class="np-popup-loc">' + escapeHtml([p.type, p.bairro].filter(Boolean).join(' · ')) + '</div>' +
					'<div class="np-popup-title">' + escapeHtml(p.title) + '</div>' +
					'<div class="np-popup-price">' + escapeHtml(p.price) + '</div>' +
					'<div class="np-popup-meta">' + escapeHtml(specs.join(' · ')) + '</div>' +
					'<div class="np-popup-actions">' +
					'<a class="np-pop-btn primary" href="' + p.url + '">' + (cfg.i18n && cfg.i18n.viewDetails || 'Ver detalhes') + '</a>' +
					'<a class="np-pop-btn" href="' + gmaps + '" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-up-right-from-square"></i> Google Maps</a>' +
					'<a class="np-pop-btn" href="' + dir + '" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-diamond-turn-right"></i> Como chegar</a>' +
					'</div>' +
					'</div>';
				window.L.marker([p.lat, p.lng], { icon: icon }).addTo(map).bindPopup(popup, { className: 'np-popup-wrap', maxWidth: 280 });
			});

			mapEl.addEventListener('wheel', function (e) {
				if (e.shiftKey) {
					e.preventDefault();
					e.stopPropagation();
					map.setZoom(map.getZoom() + (e.deltaY > 0 ? -0.5 : 0.5));
				}
			}, { passive: false, capture: true });

			setTimeout(function () { map.invalidateSize(); }, 80);
		}
	}

	function fmtBRLShort(v) {
		if (v >= 1000000) {
			var n = (v / 1000000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
			return 'R$ ' + n + 'M';
		}
		if (v >= 1000) {
			return 'R$ ' + Math.round(v / 1000).toLocaleString('pt-BR') + 'k';
		}
		return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
	}

	// ── Carousel do detalhe (single-image swap, igual ao React) ─────────────
	function initCarousel() {
		document.querySelectorAll('[data-carousel]').forEach(function (root) {
			var urls = [];
			try { urls = JSON.parse(root.getAttribute('data-urls') || '[]'); } catch (e) {}
			if (urls.length <= 1) return;

			var img       = root.querySelector('[data-carousel-img]');
			var counter   = root.querySelector('[data-carousel-counter]');
			var prev      = root.querySelector('[data-carousel-prev]');
			var next      = root.querySelector('[data-carousel-next]');
			var thumbsEl  = root.querySelector('.carousel-thumbs');
			var thumbs    = root.querySelectorAll('.carousel-thumbs button');
			var idx       = 0;

			var animBusy = false;
			function go(n, dir) {
				var newIdx = ((n % urls.length) + urls.length) % urls.length;
				if (newIdx === idx) return;
				if (animBusy) return; // ignora cliques durante animação em andamento
				var oldIdx = idx;
				if (typeof dir !== 'number') {
					dir = (newIdx > oldIdx) ? 1 : -1;
					// Wrap-around: ex: do último pro primeiro deveria ir pra frente (esquerda)
					if (newIdx === 0 && oldIdx === urls.length - 1) dir = 1;
					if (newIdx === urls.length - 1 && oldIdx === 0) dir = -1;
				}
				idx = newIdx;

				if (img) {
					animBusy = true;
					var parent = img.parentNode;
					var newImg = img.cloneNode(false);
					newImg.removeAttribute('data-carousel-img');
					newImg.style.position = 'absolute';
					newImg.style.top = '0';
					newImg.style.left = '0';
					newImg.style.width = '100%';
					newImg.style.height = '100%';
					newImg.style.objectFit = 'cover';
					newImg.style.transform = 'translateX(' + (dir * 100) + '%)';
					newImg.style.transition = 'none';

					function startSlide() {
						parent.appendChild(newImg);
						// Força layout pra browser registrar a posição inicial.
						void newImg.offsetWidth;
						newImg.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)';
						newImg.style.transform = 'translateX(0)';

						img.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)';
						img.style.transform = 'translateX(' + (-dir * 100) + '%)';

						setTimeout(function () {
							img.remove();
							newImg.style.position = '';
							newImg.style.top = '';
							newImg.style.left = '';
							newImg.style.width = '';
							newImg.style.height = '';
							newImg.style.objectFit = '';
							newImg.style.transition = '';
							newImg.style.transform = '';
							newImg.setAttribute('data-carousel-img', '');
							img = newImg;
							animBusy = false;
						}, 560);
					}

					newImg.src = urls[idx];
					if (newImg.complete && newImg.naturalWidth > 0) {
						startSlide();
					} else {
						newImg.onload = function () { newImg.onload = null; startSlide(); };
					}
				}

				if (counter) counter.textContent = (idx + 1) + ' / ' + urls.length;
				thumbs.forEach(function (t, i) { t.classList.toggle('is-on', i === idx); });

				// Scroll horizontal do thumb ativo pro centro da barra (sem mexer no scroll da página).
				var active = thumbs[idx];
				if (active && thumbsEl) {
					var target = active.offsetLeft - (thumbsEl.clientWidth / 2) + (active.offsetWidth / 2);
					thumbsEl.scrollTo({ left: target, behavior: 'smooth' });
				}
			}

			if (prev) prev.addEventListener('click', function () { go(idx - 1, -1); });
			if (next) next.addEventListener('click', function () { go(idx + 1,  1); });

			// Drag-to-scroll dos thumbs + click só dispara se não houve drag.
			var drag = { active: false, startX: 0, scrollLeft: 0, moved: false };
			if (thumbsEl) {
				thumbsEl.addEventListener('mousedown', function (e) {
					drag.active = true;
					drag.startX = e.pageX - thumbsEl.offsetLeft;
					drag.scrollLeft = thumbsEl.scrollLeft;
					drag.moved = false;
					thumbsEl.style.cursor = 'grabbing';
				});
				thumbsEl.addEventListener('mousemove', function (e) {
					if (!drag.active) return;
					e.preventDefault();
					var x = e.pageX - thumbsEl.offsetLeft;
					var delta = x - drag.startX;
					if (Math.abs(delta) > 4) drag.moved = true;
					thumbsEl.scrollLeft = drag.scrollLeft - delta;
				});
				function endDrag() {
					drag.active = false;
					thumbsEl.style.cursor = '';
				}
				thumbsEl.addEventListener('mouseup', endDrag);
				thumbsEl.addEventListener('mouseleave', endDrag);
			}

			thumbs.forEach(function (t, i) {
				t.addEventListener('click', function (e) {
					if (drag.moved) { e.preventDefault(); return; }
					go(i);
				});
			});

			// Setas do teclado.
			document.addEventListener('keydown', function (e) {
				var tag = (e.target && e.target.tagName) || '';
				if (tag === 'INPUT' || tag === 'TEXTAREA') return;
				if (e.key === 'ArrowRight') go(idx + 1,  1);
				if (e.key === 'ArrowLeft')  go(idx - 1, -1);
			});
		});
	}

	// ── Share button ────────────────────────────────────────────────────────
	function initShare() {
		document.querySelectorAll('[data-share]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				try {
					if (navigator.share) {
						navigator.share({ title: document.title, url: location.href }).catch(function () {});
					} else if (navigator.clipboard) {
						navigator.clipboard.writeText(location.href);
						btn.setAttribute('aria-label', 'Link copiado');
					}
				} catch (e) {}
			});
		});
	}

	// ── Detalhe map (alinhado ao DetailMap.tsx) ─────────────────────────────
	function initDetailMap() {
		var el = document.querySelector('.detail-map');
		if (!el || typeof window.L === 'undefined' || typeof window.L.map !== 'function') return;
		var lat = parseFloat(el.getAttribute('data-lat'));
		var lng = parseFloat(el.getAttribute('data-lng'));
		if (isNaN(lat) || isNaN(lng)) return;
		var label = el.getAttribute('data-label') || '';

		var map = window.L.map(el, { attributionControl: false, scrollWheelZoom: false, zoomControl: true })
			.setView([lat, lng], 15);
		window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

		var icon = window.L.divIcon({
			className: 'np-pin',
			html: '<div class="np-pin-dot is-on">' + escapeHtml(label) + '</div><div class="np-pin-stem"></div>',
			iconSize: [110, 36],
			iconAnchor: [55, 36],
		});
		window.L.marker([lat, lng], { icon: icon }).addTo(map);

		// Shift+wheel para zoom (Lenis está controlando o scroll normal).
		el.addEventListener('wheel', function (e) {
			if (e.shiftKey) {
				e.preventDefault();
				e.stopPropagation();
				map.setZoom(map.getZoom() + (e.deltaY > 0 ? -0.5 : 0.5));
			}
		}, { passive: false, capture: true });

		setTimeout(function () { map.invalidateSize(); }, 80);
	}

	function escapeHtml(s) {
		return String(s).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}

	// ── Contact form → WhatsApp deep link ───────────────────────────────────
	function initContactForm() {
		var form = document.querySelector('[data-casa-aberta-contact]');
		if (!form || !cfg.whatsappNumber) return;
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var fd = new FormData(form);
			var lines = [
				'Olá! ' + (fd.get('ca_topic') || ''),
				fd.get('ca_name') ? 'Nome: ' + fd.get('ca_name') : '',
				fd.get('ca_phone') ? 'Telefone: ' + fd.get('ca_phone') : '',
				fd.get('ca_msg') ? 'Mensagem: ' + fd.get('ca_msg') : ''
			].filter(Boolean).join('\n');
			var url = 'https://wa.me/' + cfg.whatsappNumber + '?text=' + encodeURIComponent(lines);
			window.open(url, '_blank', 'noopener,noreferrer');
		});
	}

	// ── Mobile hamburger ────────────────────────────────────────────────────
	function initMobileNav() {
		var btn  = document.querySelector('[data-nav-hamburger]');
		var menu = document.getElementById('nav-mobile');
		if (!btn || !menu) return;
		var icon = btn.querySelector('[data-nav-hamburger-icon]');

		function toggle(force) {
			var open = (typeof force === 'boolean') ? force : menu.hasAttribute('hidden');
			if (open) {
				menu.removeAttribute('hidden');
				btn.setAttribute('aria-expanded', 'true');
				btn.setAttribute('aria-label', 'Fechar menu');
				if (icon) { icon.classList.remove('fa-bars'); icon.classList.add('fa-xmark'); }
			} else {
				menu.setAttribute('hidden', '');
				btn.setAttribute('aria-expanded', 'false');
				btn.setAttribute('aria-label', 'Abrir menu');
				if (icon) { icon.classList.remove('fa-xmark'); icon.classList.add('fa-bars'); }
			}
		}
		btn.addEventListener('click', function () { toggle(); });
		menu.querySelectorAll('a').forEach(function (a) {
			a.addEventListener('click', function () { toggle(false); });
		});
		window.addEventListener('resize', function () {
			if (window.innerWidth > 860) toggle(false);
		});
	}

	// ── Nav search (desktop + mobile) — REST API ────────────────────────────
	function initNavSearch() {
		var root       = document.querySelector('[data-nav-search]');
		var toggleBtn  = root && root.querySelector('[data-nav-search-toggle]');
		var input      = root && root.querySelector('[data-nav-search-input]');
		var results    = root && root.querySelector('[data-nav-search-results]');
		var mInput     = document.querySelector('[data-nav-mobile-search]');
		var mResults   = document.querySelector('[data-nav-mobile-search-results]');
		var mClear     = document.querySelector('[data-nav-mobile-search-clear]');

		var lastReq = 0;

		function renderResults(target, items, query) {
			target.innerHTML = '';
			if (!query) { target.setAttribute('hidden', ''); return; }
			if (!items || !items.length) {
				target.innerHTML = '<div class="nav-search-empty">' + (cfg.i18n && cfg.i18n.noResults || 'Nenhum imóvel encontrado.') + '</div>';
				target.removeAttribute('hidden');
				return;
			}
			items.forEach(function (it) {
				var thumb  = it._embedded && it._embedded['wp:featuredmedia'] && it._embedded['wp:featuredmedia'][0]
					? (it._embedded['wp:featuredmedia'][0].media_details && it._embedded['wp:featuredmedia'][0].media_details.sizes && it._embedded['wp:featuredmedia'][0].media_details.sizes.thumbnail
						? it._embedded['wp:featuredmedia'][0].media_details.sizes.thumbnail.source_url
						: it._embedded['wp:featuredmedia'][0].source_url)
					: '';
				var bairro = it._embedded && it._embedded['wp:term']
					? (function () {
						var found = '';
						it._embedded['wp:term'].forEach(function (terms) {
							terms.forEach(function (t) {
								if (t.taxonomy === 'bairro' && !found) found = t.name;
							});
						});
						return found;
					}())
					: '';
				var tipo = it._embedded && it._embedded['wp:term']
					? (function () {
						var found = '';
						it._embedded['wp:term'].forEach(function (terms) {
							terms.forEach(function (t) {
								if (t.taxonomy === 'tipo_imovel' && !found) found = t.name;
							});
						});
						return found;
					}())
					: '';
				var price = (it.meta && (it.meta._casa_aberta_price || it.meta._casa_aberta_rent)) || '';
				var a = document.createElement('a');
				a.className = 'nav-search-result';
				a.href = it.link;
				a.innerHTML =
					(thumb ? '<img src="' + thumb + '" alt="" />' : '') +
					'<div class="nav-search-result-info">' +
					'<div class="nav-search-result-title">' + (it.title.rendered || '') + '</div>' +
					'<div class="nav-search-result-meta">' + [bairro, tipo].filter(Boolean).join(' · ') + '</div>' +
					'</div>' +
					(price ? '<span class="nav-search-result-price">' + fmtBRLShort(parseFloat(price)) + '</span>' : '');
				target.appendChild(a);
			});
			target.removeAttribute('hidden');
		}

		function doSearch(query, target) {
			if (!query.trim()) { target.setAttribute('hidden', ''); target.innerHTML = ''; return; }
			var reqId = ++lastReq;
			fetch(cfg.restUrl + 'wp/v2/imovel?_embed&per_page=6&search=' + encodeURIComponent(query.trim()), { credentials: 'same-origin' })
				.then(function (r) { return r.json(); })
				.then(function (items) {
					if (reqId !== lastReq) return; // descarte respostas atrasadas
					renderResults(target, Array.isArray(items) ? items : [], query.trim());
				})
				.catch(function () {});
		}

		var typeTimer = null;
		function bindInput(inp, tgt, onClear) {
			if (!inp || !tgt) return;
			inp.addEventListener('input', function () {
				clearTimeout(typeTimer);
				typeTimer = setTimeout(function () { doSearch(inp.value, tgt); }, 220);
				if (onClear) onClear(inp.value);
			});
			inp.addEventListener('keydown', function (e) {
				if (e.key === 'Escape') { inp.value = ''; tgt.setAttribute('hidden', ''); tgt.innerHTML = ''; if (onClear) onClear(''); }
			});
		}

		// Desktop
		if (toggleBtn && input && results) {
			toggleBtn.addEventListener('click', function () {
				toggleBtn.setAttribute('hidden', '');
				input.removeAttribute('hidden');
				input.focus();
			});
			bindInput(input, results);
			document.addEventListener('mousedown', function (e) {
				if (!root.contains(e.target) && !input.hasAttribute('hidden')) {
					input.setAttribute('hidden', '');
					toggleBtn.removeAttribute('hidden');
					input.value = '';
					results.setAttribute('hidden', '');
					results.innerHTML = '';
				}
			});
		}

		// Mobile
		if (mInput && mResults) {
			bindInput(mInput, mResults, function (v) {
				if (mClear) {
					if (v) mClear.removeAttribute('hidden');
					else   mClear.setAttribute('hidden', '');
				}
			});
			if (mClear) mClear.addEventListener('click', function () {
				mInput.value = '';
				mResults.setAttribute('hidden', '');
				mResults.innerHTML = '';
				mClear.setAttribute('hidden', '');
				mInput.focus();
			});
		}
	}

	// ── Parallax (data-parallax="0.1") ──────────────────────────────────────
	function initParallax() {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		var els = document.querySelectorAll('[data-parallax]');
		if (!els.length) return;
		var raf = 0;
		function apply() {
			raf = 0;
			var vh = window.innerHeight;
			els.forEach(function (el) {
				var speed = parseFloat(el.getAttribute('data-parallax') || '0.15');
				var r = el.getBoundingClientRect();
				var center = r.top + r.height / 2;
				var offset = (center - vh / 2) * -speed;
				el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
			});
		}
		function onScroll() { if (!raf) raf = requestAnimationFrame(apply); }
		apply();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
	}

	// ── Boot ────────────────────────────────────────────────────────────────
	function boot() {
		initIntro();
		initLenis();
		initMobileNav();
		initNavSearch();
		initHomeSearch();
		initArchive();
		initCarousel();
		initDetailMap();
		initContactForm();
		initShare();
		initParallax();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', boot);
	} else {
		boot();
	}
})();
