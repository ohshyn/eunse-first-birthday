/* Eunse's gift-box gallery. No services, tracking or external dependencies. */
(function () {
  'use strict';

  let instanceCount = 0;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function icon(kind) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const shapes = {
      close: ['M6 6l12 12M18 6 6 18'],
      prev: ['m14 6-6 6 6 6'],
      next: ['m10 6 6 6-6 6'],
      play: ['m9 5 10 7-10 7Z'],
      photo: ['M4 4h16v16H4Z', 'm4 16 5-6 4 4 3-3 4 5', 'M8 8h.01'],
      retry: ['M19 7a8 8 0 1 0 1 9M19 3v5h-5']
    };
    (shapes[kind] || shapes.photo).forEach(d => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  }

  function safeMediaURL(value, imageOnly) {
    if (typeof value !== 'string' || !value.trim()) return '';
    const valueTrimmed = value.trim();
    if (/^data:/i.test(valueTrimmed)) {
      return /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(valueTrimmed) ? valueTrimmed : '';
    }
    try {
      const url = new URL(valueTrimmed, document.baseURI);
      if (url.protocol === 'https:' || url.protocol === 'http:') return valueTrimmed;
      if (url.protocol === 'blob:' && url.origin === location.origin) return valueTrimmed;
      // Relative paths work when the downloaded invitation is opened locally.
      if (url.protocol === 'file:' && !/^[a-z][a-z0-9+.-]*:/i.test(valueTrimmed)) return valueTrimmed;
    } catch (_) { /* Invalid URLs remain out of the gallery. */ }
    return '';
  }

  function normalizeItems(items) {
    if (!Array.isArray(items)) return [];
    return items.reduce((valid, item) => {
      if (!item || typeof item !== 'object') return valid;
      const src = safeMediaURL(item.src, false);
      if (!src) return valid;
      const type = item.type === 'video' || (!item.type && /\.(mp4|webm|mov)(?:$|[?#])/i.test(src)) ? 'video' : 'image';
      if (type === 'video' && /^data:/i.test(src)) return valid;
      valid.push({
        src,
        type,
        thumb: safeMediaURL(item.thumb, true),
        poster: safeMediaURL(item.poster, true),
        alt: typeof item.alt === 'string' && item.alt.trim() ? item.alt : type === 'video' ? '은세의 성장 영상' : '은세의 성장 사진',
        caption: typeof item.caption === 'string' ? item.caption : ''
      });
      return valid;
    }, []);
  }

  function emptyPicture(index, uid) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 110 140');
    svg.setAttribute('aria-hidden', 'true');
    const palette = ['#e5a1bb', '#9cbfaa', '#b6a3d2'];
    const color = palette[index % palette.length];
    const motifs = [
      'M55 91C48 82 27 72 28 57C29 42 48 41 55 53C65 38 83 44 83 58C83 72 64 86 55 91Z',
      'M30 84Q55 73 80 84L78 100Q55 108 32 100ZM34 82V66Q55 57 76 66L78 83M54 61V44M50 39Q49 30 56 25Q63 37 54 41',
      'M55 67C29 38 13 59 27 72Q37 79 55 68C80 39 98 60 82 72Q71 81 55 67ZM52 71Q41 86 38 104M60 72Q67 88 77 101'
    ];
    const defs = document.createElementNS(SVG_NS, 'defs');
    const filter = document.createElementNS(SVG_NS, 'filter');
    const filterId = 'pg-crayon-' + uid + '-' + index;
    filter.setAttribute('id', filterId);
    const turb = document.createElementNS(SVG_NS, 'feTurbulence');
    turb.setAttribute('type', 'fractalNoise');
    turb.setAttribute('baseFrequency', '.62');
    turb.setAttribute('numOctaves', '2');
    turb.setAttribute('seed', String(11 + index));
    turb.setAttribute('result', 'noise');
    const composite = document.createElementNS(SVG_NS, 'feComposite');
    composite.setAttribute('in', 'SourceGraphic');
    composite.setAttribute('in2', 'noise');
    composite.setAttribute('operator', 'arithmetic');
    composite.setAttribute('k1', '.15');
    composite.setAttribute('k2', '.8');
    composite.setAttribute('k3', '0');
    composite.setAttribute('k4', '0');
    filter.append(turb, composite);
    defs.appendChild(filter);
    svg.appendChild(defs);
    [0, 1].forEach(pass => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', motifs[index % motifs.length]);
      path.setAttribute('stroke', color);
      path.setAttribute('stroke-width', pass ? '2.4' : '5');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      path.setAttribute('fill', index === 0 ? color : 'none');
      path.setAttribute('fill-opacity', '.22');
      path.setAttribute('opacity', pass ? '.52' : '.8');
      path.setAttribute('filter', 'url(#' + filterId + ')');
      if (pass) path.setAttribute('transform', 'translate(1.2 -1)');
      svg.appendChild(path);
    });
    return svg;
  }

  window.initPartyGallery = function initPartyGallery(options) {
    const container = options && options.container;
    if (!(container instanceof Element)) throw new TypeError('A gallery container is required.');
    const uid = ++instanceCount;
    const listeners = new AbortController();
    const signal = listeners.signal;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionIsReduced = () => reducedMotion.matches || document.documentElement.dataset.motion === 'off';
    let items = normalizeItems(options.items);
    let currentIndex = 0;
    let isOpen = false;
    let trigger = null;
    let scrollLock = null;
    let resizeObserver = null;
    let motionObserver = null;
    let scrollFrame = 0;
    let activeWrap = null;
    let gesture = null;
    let lastSwipe = 0;
    let fallbackInert = [];
    let destroyed = false;

    container.classList.add('party-gallery');
    container.replaceChildren();
    const strip = node('div', 'pg-strip');
    strip.setAttribute('aria-label', '은세의 사진과 영상');
    strip.setAttribute('role', 'list');
    const nav = node('div', 'pg-strip-nav');
    const stripPrev = node('button', 'pg-strip-arrow');
    stripPrev.type = 'button';
    stripPrev.setAttribute('aria-label', '앞쪽 사진과 영상 보기');
    stripPrev.appendChild(icon('prev'));
    const stripNext = node('button', 'pg-strip-arrow');
    stripNext.type = 'button';
    stripNext.setAttribute('aria-label', '뒤쪽 사진과 영상 보기');
    stripNext.appendChild(icon('next'));
    const stripCounter = node('span', 'pg-strip-count');
    nav.append(stripPrev, stripCounter, stripNext);
    const hint = node('p', 'pg-hint');
    container.append(strip, nav, hint);

    const modal = node('dialog', 'pg-modal');
    modal.setAttribute('aria-labelledby', 'pg-title-' + uid);
    const topbar = node('div', 'pg-topbar');
    const title = node('span', 'pg-modal-title', '은세의 소중한 순간');
    title.id = 'pg-title-' + uid;
    const closeButton = node('button', 'pg-modal-close');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', '확대 보기 닫기');
    closeButton.appendChild(icon('close'));
    topbar.append(title, closeButton);
    const stage = node('div', 'pg-stage');
    const previous = node('button', 'pg-modal-arrow pg-modal-previous');
    previous.type = 'button';
    previous.setAttribute('aria-label', '이전 사진 또는 영상');
    previous.appendChild(icon('prev'));
    const next = node('button', 'pg-modal-arrow pg-modal-next');
    next.type = 'button';
    next.setAttribute('aria-label', '다음 사진 또는 영상');
    next.appendChild(icon('next'));
    const bottom = node('div', 'pg-bottom');
    const caption = node('p', 'pg-caption');
    const modalCounter = node('span', 'pg-modal-count');
    modalCounter.setAttribute('aria-live', 'polite');
    modalCounter.setAttribute('aria-atomic', 'true');
    const modalHint = node('span', 'pg-modal-hint');
    bottom.append(caption, modalCounter, modalHint);
    modal.append(topbar, stage, previous, next, bottom);
    document.body.appendChild(modal);

    const on = (el, event, handler, opts) => el.addEventListener(event, handler, Object.assign({}, opts || {}, { signal }));

    function syncMotionPreference() {
      if (!motionIsReduced()) return;
      [container, modal].forEach(el => {
        if (typeof el.getAnimations === 'function') el.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      });
      strip.scrollTo({ left: strip.scrollLeft, behavior: 'instant' });
      if (activeWrap) {
        activeWrap.classList.remove('pg-is-dragging');
        activeWrap.style.transform = '';
      }
    }
    motionObserver = new MutationObserver(syncMotionPreference);
    motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    if (typeof reducedMotion.addEventListener === 'function') on(reducedMotion, 'change', syncMotionPreference);

    function updateStripCounter() {
      scrollFrame = 0;
      if (!items.length) return;
      const first = strip.querySelector('.pg-thumb');
      if (!first) return;
      const spacing = parseFloat(getComputedStyle(strip).columnGap) || 8;
      const step = first.getBoundingClientRect().width + spacing;
      const firstIndex = Math.min(items.length - 1, Math.max(0, Math.round(strip.scrollLeft / step)));
      const lastIndex = Math.min(items.length, firstIndex + 3);
      stripCounter.textContent = items.length < 4 ? items.length + '개의 순간' : (firstIndex + 1) + '–' + lastIndex + ' / ' + items.length;
      stripPrev.disabled = strip.scrollLeft < 2;
      stripNext.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
      nav.classList.toggle('pg-single-page', items.length <= 3);
    }

    function scrollStrip(direction) {
      const first = strip.querySelector('.pg-thumb');
      if (!first) return;
      const gap = parseFloat(getComputedStyle(strip).columnGap) || 8;
      const step = first.getBoundingClientRect().width + gap;
      strip.scrollBy({ left: direction * step * 3, behavior: motionIsReduced() ? 'instant' : 'smooth' });
    }

    function renderThumbs() {
      strip.replaceChildren();
      strip.scrollLeft = 0;
      container.classList.toggle('pg-is-empty', !items.length);
      nav.hidden = !items.length;
      if (!items.length) {
        for (let i = 0; i < 3; i++) {
          const frame = node('div', 'pg-placeholder pg-placeholder-' + i);
          frame.setAttribute('role', 'listitem');
          frame.setAttribute('aria-label', '사진과 영상을 담을 자리');
          let artwork = typeof options.emptyArtwork === 'function' ? options.emptyArtwork(i) : options.emptyArtwork;
          if (artwork instanceof Node) artwork = artwork.cloneNode(true);
          else artwork = emptyPicture(i, uid);
          frame.appendChild(artwork);
          strip.appendChild(frame);
        }
        hint.textContent = '은세의 사진과 영상을 곧 담을게요';
        return;
      }
      items.forEach((item, i) => {
        const frame = node('div', 'pg-cell');
        frame.setAttribute('role', 'listitem');
        const button = node('button', 'pg-thumb');
        button.type = 'button';
        button.setAttribute('aria-label', (i + 1) + '번째 ' + (item.type === 'video' ? '영상' : '사진') + ' 크게 보기: ' + item.alt);
        const thumbnail = item.thumb || item.poster || (item.type === 'image' ? item.src : '');
        if (thumbnail) {
          const image = node('img', 'pg-thumb-image');
          image.alt = '';
          image.src = thumbnail;
          image.loading = i < 3 ? 'eager' : 'lazy';
          image.decoding = 'async';
          image.draggable = false;
          image.addEventListener('error', () => {
            image.remove();
            button.classList.add('pg-thumb-unavailable');
            if (!button.querySelector('.pg-type-badge')) button.appendChild(icon('photo'));
          }, { once: true });
          button.appendChild(image);
        } else {
          button.classList.add('pg-video-placeholder');
        }
        if (item.type === 'video') {
          const badge = node('span', 'pg-type-badge');
          badge.append(icon('play'), node('span', '', '영상'));
          button.appendChild(badge);
        }
        on(button, 'click', () => open(i, button));
        frame.appendChild(button);
        strip.appendChild(frame);
      });
      hint.textContent = '옆으로 넘기고, 눌러서 크게 보세요';
      requestAnimationFrame(updateStripCounter);
    }

    function pauseAndRelease(wrap) {
      if (!wrap) return;
      const video = wrap.querySelector('video');
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      wrap.remove();
    }

    function buildMedia(item) {
      const wrap = node('div', 'pg-media-wrap pg-media-loading');
      const loading = node('span', 'pg-load-message', item.type === 'video' ? '영상을 불러오는 중이에요' : '사진을 불러오는 중이에요');
      loading.setAttribute('role', 'status');
      wrap.appendChild(loading);
      const media = node(item.type === 'video' ? 'video' : 'img', 'pg-media');
      const ready = () => {
        if (!media.isConnected) return;
        wrap.classList.remove('pg-media-loading');
        loading.remove();
      };
      const fail = () => {
        if (!wrap.isConnected) return;
        wrap.classList.remove('pg-media-loading');
        media.remove();
        loading.remove();
        const error = node('div', 'pg-media-error');
        error.setAttribute('role', 'status');
        error.append(icon(item.type === 'video' ? 'play' : 'photo'), node('p', '', '이 파일을 불러오지 못했어요.'), node('span', '', '다른 사진을 보거나 다시 시도해 주세요.'));
        const retry = node('button', 'pg-retry', '다시 보기');
        retry.type = 'button';
        on(retry, 'click', () => show(currentIndex, 0));
        error.appendChild(retry);
        wrap.appendChild(error);
      };
      media.addEventListener('error', fail, { once: true });
      if (item.type === 'video') {
        media.controls = true;
        media.playsInline = true;
        media.preload = 'metadata';
        media.setAttribute('aria-label', item.alt);
        media.setAttribute('playsinline', '');
        media.setAttribute('webkit-playsinline', '');
        if (item.poster || item.thumb) media.poster = item.poster || item.thumb;
        media.addEventListener('loadedmetadata', ready, { once: true });
      } else {
        media.alt = item.alt;
        media.draggable = false;
        media.decoding = 'async';
        media.addEventListener('load', ready, { once: true });
      }
      media.src = item.src;
      wrap.appendChild(media);
      return wrap;
    }

    function show(index, direction) {
      if (!items.length || !isOpen) return;
      const requestedIndex = Number.isFinite(Number(index)) ? Math.trunc(Number(index)) : 0;
      currentIndex = ((requestedIndex % items.length) + items.length) % items.length;
      const item = items[currentIndex];
      const oldWrap = activeWrap;
      if (oldWrap) {
        const oldVideo = oldWrap.querySelector('video');
        if (oldVideo) oldVideo.pause();
        oldWrap.setAttribute('aria-hidden', 'true');
        oldWrap.inert = true;
      }
      const newWrap = buildMedia(item);
      activeWrap = newWrap;
      stage.appendChild(newWrap);
      caption.textContent = item.caption;
      caption.hidden = !item.caption;
      modalCounter.textContent = (currentIndex + 1) + ' / ' + items.length;
      modalHint.textContent = items.length > 1 ? (item.type === 'video' ? '재생 버튼으로 영상을 감상해 주세요' : '좌우로 넘겨보세요') : '';
      previous.hidden = next.hidden = items.length < 2;
      if (direction && !motionIsReduced() && typeof newWrap.animate === 'function') {
        newWrap.animate([{ opacity: 0, transform: 'translateX(' + direction * 50 + 'px) scale(.985)' }, { opacity: 1, transform: 'translateX(0) scale(1)' }], { duration: 290, easing: 'cubic-bezier(.2,.75,.25,1)' });
        if (oldWrap) {
          const anim = oldWrap.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(' + direction * -40 + 'px)' }], { duration: 210, easing: 'ease-out', fill: 'forwards' });
          anim.finished.then(() => pauseAndRelease(oldWrap)).catch(() => pauseAndRelease(oldWrap));
        }
      } else pauseAndRelease(oldWrap);
    }

    function lockScroll() {
      const body = document.body;
      const html = document.documentElement;
      scrollLock = {
        x: window.scrollX, y: window.scrollY,
        bodyPosition: body.style.position, bodyTop: body.style.top, bodyLeft: body.style.left,
        bodyWidth: body.style.width, bodyOverflow: body.style.overflow,
        htmlOverflow: html.style.overflow, htmlScrollBehavior: html.style.scrollBehavior
      };
      html.style.overflow = 'hidden';
      body.style.position = 'fixed';
      body.style.top = -scrollLock.y + 'px';
      body.style.left = -scrollLock.x + 'px';
      body.style.width = '100%';
      body.style.overflow = 'hidden';
    }

    function unlockScroll() {
      if (!scrollLock) return;
      const saved = scrollLock;
      scrollLock = null;
      const body = document.body;
      const html = document.documentElement;
      body.style.position = saved.bodyPosition;
      body.style.top = saved.bodyTop;
      body.style.left = saved.bodyLeft;
      body.style.width = saved.bodyWidth;
      body.style.overflow = saved.bodyOverflow;
      html.style.overflow = saved.htmlOverflow;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(saved.x, saved.y);
      requestAnimationFrame(() => { html.style.scrollBehavior = saved.htmlScrollBehavior; });
    }

    function open(index, source) {
      if (destroyed || !items.length) return;
      if (isOpen) { show(index, index < currentIndex ? -1 : 1); return; }
      trigger = source || document.activeElement;
      isOpen = true;
      lockScroll();
      if (typeof modal.showModal === 'function') modal.showModal();
      else {
        modal.setAttribute('open', '');
        modal.classList.add('pg-fallback');
        fallbackInert = Array.from(document.body.children).filter(el => el !== modal).map(el => [el, el.inert]);
        fallbackInert.forEach(([el]) => { el.inert = true; });
      }
      show(index, 0);
      closeButton.focus({ preventScroll: true });
    }

    function finishClose() {
      if (!isOpen) return;
      isOpen = false;
      gesture = null;
      stage.querySelectorAll('.pg-media-wrap').forEach(pauseAndRelease);
      activeWrap = null;
      fallbackInert.forEach(([el, prior]) => { el.inert = prior; });
      fallbackInert = [];
      unlockScroll();
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') trigger.focus({ preventScroll: true });
      trigger = null;
    }

    function close() {
      if (!isOpen) return;
      if (typeof modal.close === 'function') modal.close();
      else modal.removeAttribute('open');
      finishClose();
    }

    function move(direction) {
      if (!isOpen || items.length < 2) return;
      show(currentIndex + direction, direction);
    }

    on(stripPrev, 'click', () => scrollStrip(-1));
    on(stripNext, 'click', () => scrollStrip(1));
    on(strip, 'scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateStripCounter); }, { passive: true });
    on(closeButton, 'click', close);
    on(previous, 'click', () => move(-1));
    on(next, 'click', () => move(1));
    on(modal, 'cancel', e => { e.preventDefault(); close(); });
    on(modal, 'close', finishClose);
    on(modal, 'keydown', e => {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.target.closest('video,input,textarea,[contenteditable="true"]')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
      else if (e.key === 'Home') { e.preventDefault(); show(0, -1); }
      else if (e.key === 'End') { e.preventDefault(); show(items.length - 1, 1); }
      else if (e.key === 'Tab' && modal.classList.contains('pg-fallback')) {
        const focusables = Array.from(modal.querySelectorAll('button:not([hidden]):not(:disabled),video')).filter(el => el.getClientRects().length);
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    on(stage, 'click', e => {
      if (performance.now() - lastSwipe < 400) return;
      if (e.target === stage || e.target.classList.contains('pg-media-wrap')) close();
    });

    on(stage, 'pointerdown', e => {
      if (!isOpen || items.length < 2 || e.button > 0 || e.target.closest('video,button,a')) return;
      if (!e.isPrimary) { gesture = null; return; }
      // Browser-native video controls keep every gesture; swipe on an image or the surrounding canvas.
      gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), horizontal: false };
    }, { passive: true });
    on(stage, 'pointermove', e => {
      if (!gesture || e.pointerId !== gesture.id || !activeWrap) return;
      const dx = e.clientX - gesture.x;
      const dy = e.clientY - gesture.y;
      if (!gesture.horizontal && Math.abs(dy) > 20 && Math.abs(dy) > Math.abs(dx)) { gesture = null; return; }
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.15) gesture.horizontal = true;
      if (gesture.horizontal && !motionIsReduced()) {
        activeWrap.classList.add('pg-is-dragging');
        activeWrap.style.transform = 'translateX(' + dx * .35 + 'px)';
      }
    }, { passive: true });
    function endGesture(e) {
      if (!gesture || e.pointerId !== gesture.id) return;
      const saved = gesture;
      gesture = null;
      if (activeWrap) { activeWrap.classList.remove('pg-is-dragging'); activeWrap.style.transform = ''; }
      if (e.type === 'pointercancel') return;
      const dx = e.clientX - saved.x, dy = e.clientY - saved.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        lastSwipe = performance.now();
        move(dx < 0 ? 1 : -1);
      }
    }
    on(window, 'pointerup', endGesture, { passive: true });
    on(window, 'pointercancel', endGesture, { passive: true });
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateStripCounter); });
      resizeObserver.observe(strip);
    } else on(window, 'resize', updateStripCounter, { passive: true });
    renderThumbs();

    return {
      open,
      close,
      setItems(nextItems) {
        close();
        items = normalizeItems(nextItems);
        currentIndex = 0;
        renderThumbs();
      },
      get count() { return items.length; },
      get currentIndex() { return currentIndex; },
      destroy() {
        close();
        destroyed = true;
        listeners.abort();
        if (resizeObserver) resizeObserver.disconnect();
        if (motionObserver) motionObserver.disconnect();
        if (scrollFrame) cancelAnimationFrame(scrollFrame);
        modal.remove();
        container.replaceChildren();
        container.classList.remove('party-gallery', 'pg-is-empty');
      }
    };
  };
})();
