(function () {
	'use strict';

	var SEEN_KEY = 'tlstSeen';
	var MUTED_KEY = 'tlstMuted';
	var HOLD_MS = 250;
	var SWIPE_PX = 50;
	var CLOSE_PX = 80;

	var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	var bars = [];
	var V = null;

	var ICONS = {
		close: 'M6 6l12 12M18 6L6 18',
		pause: 'M8 5v14M16 5v14',
		play: 'M7 5l12 7-12 7z',
		muted: 'M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6',
		sound: 'M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12',
		share: 'M12 15V3M7 8l5-5 5 5M5 13v6h14v-6',
		prev: 'M15 5l-7 7 7 7',
		next: 'M9 5l7 7-7 7'
	};

	function storage(name) {
		try {
			var s = window[name];
			s.setItem('tlst', '1');
			s.removeItem('tlst');
			return s;
		} catch (e) {
			return null;
		}
	}

	var local = storage('localStorage');
	var session = storage('sessionStorage');

	function readSeen() {
		try {
			return (local && JSON.parse(local.getItem(SEEN_KEY))) || {};
		} catch (e) {
			return {};
		}
	}

	var seen = readSeen();

	function isSeen(story) {
		return !!seen[story.id] && seen[story.id] >= story.modified;
	}

	function markSeen(story) {
		seen[story.id] = story.modified;
		if (story.item) {
			story.item.classList.add('is-seen');
		}
		if (local) {
			try {
				local.setItem(SEEN_KEY, JSON.stringify(seen));
			} catch (e) {}
		}
	}

	function icon(name) {
		return (
			'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="' +
			ICONS[name] +
			'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
		);
	}

	function button(cls, label, name) {
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'tlst-viewer__button ' + cls;
		b.setAttribute('aria-label', label);
		b.innerHTML = icon(name);
		return b;
	}

	function setIcon(b, name, label) {
		b.innerHTML = icon(name);
		b.setAttribute('aria-label', label);
	}

	function format(text, a, b) {
		return String(text).replace('%1$s', a).replace('%2$s', b);
	}

	/* Viewer ---------------------------------------------------------- */

	function build(i18n) {
		if (V) {
			V.i18n = i18n;
			return;
		}

		var d = document.createElement('dialog');
		d.className = 'tlst-viewer';
		d.innerHTML =
			'<div class="tlst-viewer__frame">' +
			'<div class="tlst-viewer__stage"></div>' +
			'<div class="tlst-viewer__top">' +
			'<div class="tlst-viewer__progress" role="progressbar" aria-valuemin="1"></div>' +
			'<div class="tlst-viewer__bar"><p class="tlst-viewer__title"></p><div class="tlst-viewer__controls"></div></div>' +
			'</div>' +
			'<div class="tlst-viewer__bottom"><p class="tlst-viewer__caption"></p><a class="tlst-viewer__cta"></a></div>' +
			'<p class="tlst-viewer__status" role="status"></p>' +
			'</div>';
		document.body.appendChild(d);

		V = {
			el: d,
			i18n: i18n,
			frame: d.querySelector('.tlst-viewer__frame'),
			stage: d.querySelector('.tlst-viewer__stage'),
			progress: d.querySelector('.tlst-viewer__progress'),
			title: d.querySelector('.tlst-viewer__title'),
			caption: d.querySelector('.tlst-viewer__caption'),
			cta: d.querySelector('.tlst-viewer__cta'),
			status: d.querySelector('.tlst-viewer__status'),
			bar: null,
			si: 0,
			sl: 0,
			media: null,
			ready: false,
			elapsed: 0,
			last: 0,
			raf: 0,
			paused: reduceMotion,
			hold: false,
			muted: !session || session.getItem(MUTED_KEY) !== '0',
			pushed: false,
			opener: null,
			fills: []
		};

		var controls = d.querySelector('.tlst-viewer__controls');
		V.pauseBtn = button('is-pause', '', 'pause');
		V.muteBtn = button('is-mute', '', 'muted');
		V.shareBtn = button('is-share', '', 'share');
		V.closeBtn = button('is-close', '', 'close');
		V.prevBtn = button('tlst-viewer__nav is-prev', '', 'prev');
		V.nextBtn = button('tlst-viewer__nav is-next', '', 'next');
		controls.appendChild(V.pauseBtn);
		controls.appendChild(V.muteBtn);
		controls.appendChild(V.shareBtn);
		controls.appendChild(V.closeBtn);
		V.frame.appendChild(V.prevBtn);
		V.frame.appendChild(V.nextBtn);

		V.pauseBtn.addEventListener('click', function () {
			V.paused = !V.paused;
			syncPause();
		});
		V.muteBtn.addEventListener('click', function () {
			V.muted = !V.muted;
			if (session) {
				session.setItem(MUTED_KEY, V.muted ? '1' : '0');
			}
			if (V.media && V.media.tagName === 'VIDEO') {
				V.media.muted = V.muted;
			}
			syncMute();
		});
		V.shareBtn.addEventListener('click', share);
		V.closeBtn.addEventListener('click', function () {
			close(false);
		});
		V.prevBtn.addEventListener('click', prev);
		V.nextBtn.addEventListener('click', next);

		d.addEventListener('cancel', function (e) {
			e.preventDefault();
			close(false);
		});
		d.addEventListener('close', cleanup);
		d.addEventListener('click', function (e) {
			if (e.target === d) {
				close(false);
			}
		});
		d.addEventListener('keydown', onKey);

		bindGestures();

		window.addEventListener('popstate', function () {
			close(true);
		});
		document.addEventListener('visibilitychange', syncMedia);
	}

	function labels() {
		var t = V.i18n;
		V.closeBtn.setAttribute('aria-label', t.close);
		V.shareBtn.setAttribute('aria-label', t.share);
		V.prevBtn.setAttribute('aria-label', t.previous);
		V.nextBtn.setAttribute('aria-label', t.next);
		syncPause();
		syncMute();
	}

	function current() {
		return V.bar.stories[V.si];
	}

	function currentSlide() {
		return current().slides[V.sl];
	}

	function isPaused() {
		return V.paused || V.hold || document.hidden;
	}

	function syncPause() {
		setIcon(V.pauseBtn, V.paused ? 'play' : 'pause', V.paused ? V.i18n.play : V.i18n.pause);
		V.frame.classList.toggle('is-paused', V.paused);
		syncMedia();
	}

	function syncMute() {
		setIcon(V.muteBtn, V.muted ? 'muted' : 'sound', V.muted ? V.i18n.unmute : V.i18n.mute);
	}

	function syncMedia() {
		if (!V || !V.media || V.media.tagName !== 'VIDEO' || !V.el.open) {
			return;
		}
		if (isPaused()) {
			V.media.pause();
		} else if (V.ready) {
			playVideo(V.media);
		}
	}

	function playVideo(video) {
		var p = video.play();
		if (p && p.catch) {
			p.catch(function () {
				if (!video.muted) {
					video.muted = true;
					V.muted = true;
					syncMute();
					video.play().catch(function () {});
				}
			});
		}
	}

	function open(bar, index) {
		build(bar.i18n);
		V.bar = bar;
		labels();
		if (!V.el.open) {
			V.opener = document.activeElement;
			V.paused = reduceMotion;
			V.el.showModal();
			document.documentElement.classList.add('tlst-is-open');
			try {
				history.pushState({ tlstViewer: true }, '');
				V.pushed = true;
			} catch (e) {
				V.pushed = false;
			}
			V.last = performance.now();
			V.raf = requestAnimationFrame(tick);
		}
		showStory(index, 0);
		syncPause();
		V.pauseBtn.focus();
	}

	function close(fromHistory) {
		if (!V || !V.el.open) {
			return;
		}
		if (fromHistory) {
			V.pushed = false;
		}
		V.el.close();
	}

	/* Runs however the dialog was closed, including by the browser itself. */
	function cleanup() {
		if (V.el.open) {
			return;
		}
		cancelAnimationFrame(V.raf);
		stopMedia();
		V.hold = false;
		document.documentElement.classList.remove('tlst-is-open');
		if (V.pushed) {
			V.pushed = false;
			history.back();
		}
		var item = V.bar && current() && current().item;
		var target = item ? item.querySelector('button') : V.opener;
		if (target && target.focus) {
			target.focus();
		}
	}

	function showStory(si, sl) {
		V.si = si;
		var story = current();
		V.el.setAttribute('aria-label', story.title);
		V.title.textContent = story.title;

		V.progress.innerHTML = '';
		V.fills = story.slides.map(function () {
			var seg = document.createElement('span');
			seg.className = 'tlst-viewer__segment';
			var fill = document.createElement('span');
			fill.className = 'tlst-viewer__fill';
			seg.appendChild(fill);
			V.progress.appendChild(seg);
			return fill;
		});
		V.progress.setAttribute('aria-valuemax', String(story.slides.length));

		markSeen(story);
		showSlide(sl);
	}

	function stopMedia() {
		if (V.media && V.media.tagName === 'VIDEO') {
			V.media.pause();
			V.media.removeAttribute('src');
			V.media.load();
		}
		V.media = null;
		V.ready = false;
	}

	function showSlide(sl) {
		stopMedia();
		V.sl = sl;
		V.elapsed = 0;

		var story = current();
		var slide = currentSlide();

		V.fills.forEach(function (fill, i) {
			fill.style.transform = 'scaleX(' + (i < sl ? 1 : 0) + ')';
		});
		V.progress.setAttribute('aria-valuenow', String(sl + 1));
		V.progress.setAttribute('aria-valuetext', format(V.i18n.position, sl + 1, story.slides.length));

		V.frame.className = 'tlst-viewer__frame is-' + slide.type + (V.paused ? ' is-paused' : '');
		V.frame.style.backgroundColor = slide.bg || '';
		V.frame.style.color = slide.color || '';
		V.stage.innerHTML = '';

		if (slide.type === 'image') {
			var img = document.createElement('img');
			img.className = 'tlst-viewer__media';
			img.alt = slide.alt || '';
			img.decoding = 'async';
			img.style.objectPosition = slide.focal || '50% 50%';
			if (slide.srcset) {
				img.srcset = slide.srcset;
				img.sizes = '(max-aspect-ratio: 9/16) 100vw, 56.25vh';
			}
			img.src = slide.src;
			V.media = img;
			V.stage.appendChild(img);
			if (img.complete) {
				begin();
			} else {
				img.addEventListener('load', begin, { once: true });
				img.addEventListener('error', begin, { once: true });
			}
		} else if (slide.type === 'video') {
			var video = document.createElement('video');
			video.className = 'tlst-viewer__media';
			video.setAttribute('playsinline', '');
			video.playsInline = true;
			video.muted = V.muted;
			if (V.muted) {
				video.setAttribute('muted', '');
			}
			video.preload = 'auto';
			if (slide.poster) {
				video.poster = slide.poster;
			}
			if (slide.alt) {
				video.setAttribute('aria-label', slide.alt);
			}
			video.src = slide.src;
			video.addEventListener('ended', function () {
				if (V.media === video) {
					next();
				}
			});
			video.addEventListener(
				'error',
				function () {
					if (V.media === video) {
						V.media = null;
						begin();
					}
				},
				{ once: true }
			);
			video.addEventListener('loadeddata', begin, { once: true });
			V.media = video;
			V.stage.appendChild(video);
		} else {
			begin();
		}

		V.caption.textContent = slide.caption || '';
		V.caption.hidden = !slide.caption;

		if (slide.cta) {
			V.cta.textContent = slide.cta.label;
			V.cta.href = slide.cta.url;
			if (slide.cta.newTab) {
				V.cta.target = '_blank';
				V.cta.rel = 'noopener';
			} else {
				V.cta.removeAttribute('target');
				V.cta.removeAttribute('rel');
			}
			V.cta.hidden = false;
		} else {
			V.cta.hidden = true;
			V.cta.removeAttribute('href');
		}

		V.muteBtn.hidden = slide.type !== 'video';
		preloadNext();
	}

	function begin() {
		if (V.ready) {
			return;
		}
		V.ready = true;
		V.elapsed = 0;
		syncMedia();
	}

	function preloadNext() {
		var story = current();
		var nextSlide = story.slides[V.sl + 1] || (V.bar.stories[V.si + 1] && V.bar.stories[V.si + 1].slides[0]);
		if (nextSlide && nextSlide.type === 'image') {
			var img = new Image();
			if (nextSlide.srcset) {
				img.sizes = '(max-aspect-ratio: 9/16) 100vw, 56.25vh';
				img.srcset = nextSlide.srcset;
			}
			img.src = nextSlide.src;
		}
	}

	function tick(now) {
		V.raf = requestAnimationFrame(tick);
		var dt = now - V.last;
		V.last = now;
		if (!V.ready || isPaused()) {
			return;
		}

		var slide = currentSlide();
		var p;
		if (slide.type === 'video' && V.media) {
			var length = Math.min(V.media.duration || slide.duration, slide.duration);
			p = length ? V.media.currentTime / length : 0;
			if (p >= 1) {
				next();
				return;
			}
		} else {
			V.elapsed += dt;
			p = V.elapsed / ((slide.type === 'video' ? 5 : slide.duration) * 1000);
			if (p >= 1) {
				next();
				return;
			}
		}
		if (V.fills[V.sl]) {
			V.fills[V.sl].style.transform = 'scaleX(' + Math.min(1, p) + ')';
		}
	}

	function next() {
		var story = current();
		if (V.sl + 1 < story.slides.length) {
			showSlide(V.sl + 1);
		} else {
			nextStory();
		}
	}

	function prev() {
		if (V.sl > 0) {
			showSlide(V.sl - 1);
		} else if (V.si > 0) {
			showStory(V.si - 1, 0);
		} else {
			showSlide(0);
		}
	}

	function nextStory() {
		if (V.si + 1 < V.bar.stories.length) {
			showStory(V.si + 1, 0);
		} else {
			close(false);
		}
	}

	function prevStory() {
		showStory(V.si > 0 ? V.si - 1 : 0, 0);
	}

	function onKey(e) {
		if (e.key === 'Escape' || e.key === 'Esc') {
			e.preventDefault();
			close(false);
		} else if (e.key === 'ArrowRight') {
			e.preventDefault();
			next();
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			prev();
		} else if ((e.key === ' ' || e.key === 'Spacebar') && !e.target.closest('button, a')) {
			e.preventDefault();
			V.paused = !V.paused;
			syncPause();
		}
	}

	function bindGestures() {
		var down = null;
		var timer = 0;

		V.frame.addEventListener('contextmenu', function (e) {
			if (!e.target.closest('a')) {
				e.preventDefault();
			}
		});

		V.frame.addEventListener('pointerdown', function (e) {
			if (e.button > 0 || e.target.closest('button, a')) {
				down = null;
				return;
			}
			down = { x: e.clientX, y: e.clientY };
			clearTimeout(timer);
			timer = setTimeout(function () {
				V.hold = true;
				V.frame.classList.add('is-held');
				syncMedia();
			}, HOLD_MS);
		});

		function release(e, cancelled) {
			clearTimeout(timer);
			var wasHeld = V.hold;
			if (wasHeld) {
				V.hold = false;
				V.frame.classList.remove('is-held');
				syncMedia();
			}
			if (!down || cancelled) {
				down = null;
				return;
			}
			var dx = e.clientX - down.x;
			var dy = e.clientY - down.y;
			down = null;

			if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
				if (dx < 0) {
					nextStory();
				} else {
					prevStory();
				}
			} else if (dy > CLOSE_PX && dy > Math.abs(dx)) {
				close(false);
			} else if (!wasHeld && Math.abs(dx) < 10 && Math.abs(dy) < 10) {
				var rect = V.frame.getBoundingClientRect();
				if (e.clientX - rect.left < rect.width / 3) {
					prev();
				} else {
					next();
				}
			}
		}

		V.frame.addEventListener('pointerup', function (e) {
			release(e, false);
		});
		V.frame.addEventListener('pointercancel', function (e) {
			release(e, true);
		});
	}

	function share() {
		var story = current();
		var url = window.location.href.split('#')[0] + '#story-' + story.id;
		var wasPaused = V.paused;
		V.paused = true;
		syncPause();

		function done(message) {
			if (message) {
				V.status.textContent = message;
				setTimeout(function () {
					V.status.textContent = '';
				}, 2500);
			}
			V.paused = wasPaused;
			syncPause();
		}

		if (navigator.share) {
			navigator.share({ title: story.title, url: url }).then(
				function () {
					done('');
				},
				function () {
					done('');
				}
			);
		} else if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(url).then(
				function () {
					done(V.i18n.copied);
				},
				function () {
					done('');
				}
			);
		} else {
			done('');
		}
	}

	/* Bars ------------------------------------------------------------ */

	function initBar(root) {
		var dataEl = root.querySelector('.tlst-bar__data');
		if (!dataEl) {
			return;
		}
		var data;
		try {
			data = JSON.parse(dataEl.textContent);
		} catch (e) {
			return;
		}

		var byId = {};
		(data.stories || []).forEach(function (s) {
			byId[s.id] = s;
		});

		var now = Date.now() / 1000;
		var bar = { root: root, stories: [], i18n: data.i18n || {} };

		Array.prototype.forEach.call(root.querySelectorAll('.tlst-bar__item'), function (item) {
			var story = byId[item.getAttribute('data-story')];
			if (!story || (story.expires && story.expires <= now)) {
				item.hidden = true;
				return;
			}
			var index = bar.stories.length;
			story.item = item;
			bar.stories.push(story);
			if (isSeen(story)) {
				item.classList.add('is-seen');
			}
			item.querySelector('button').addEventListener('click', function () {
				open(bar, index);
			});
		});

		if (!bar.stories.length) {
			root.hidden = true;
			return;
		}
		bars.push(bar);
	}

	function openFromHash() {
		var match = /^#story-(\d+)$/.exec(window.location.hash);
		if (!match) {
			return;
		}
		var id = parseInt(match[1], 10);
		for (var b = 0; b < bars.length; b++) {
			for (var s = 0; s < bars[b].stories.length; s++) {
				if (bars[b].stories[s].id === id) {
					open(bars[b], s);
					return;
				}
			}
		}
	}

	function init() {
		if (typeof HTMLDialogElement === 'undefined') {
			return;
		}
		Array.prototype.forEach.call(document.querySelectorAll('.tlst-bar'), initBar);
		openFromHash();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
