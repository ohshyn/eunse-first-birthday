(() => {
  'use strict';
  const root = document.documentElement;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const reducedPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedPreference.matches;
  let manualMotion = false;
  let viewportHeight = window.innerHeight;
  let frameRequested = false;
  let celebrationVisible = false;
  let burstArmed = true;
  let gallery;

  // All illustrations are native vectors, bundled locally with the invitation.
  document.querySelectorAll('[data-art]').forEach((node, i) => {
    const source = window.PartyArt && window.PartyArt[node.dataset.art];
    if (!source) return;
    // Instance-specific paint IDs prevent repeated bows/balloons sharing SVG paint servers.
    const prefix = `party-${i}-`;
    node.innerHTML = source.replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
      .replace(/url\(#([^)]*)\)/g, (_, id) => `url(#${prefix}${id})`)
      .replace(/(href=")#([^"]+)/g, (_, head, id) => head + '#' + prefix + id);
    if (/^gift(Back|Front|Lid)$/.test(node.dataset.art)) {
      node.querySelector('svg')?.setAttribute('preserveAspectRatio', 'none');
    }
  });

  const opening = document.getElementById('opening');
  const envelope = document.getElementById('envelope');
  const openButton = document.getElementById('open-invitation');
  const welcome = document.getElementById('invitation');
  const balloons = document.getElementById('when-where');
  const balloonNodes = [...document.querySelectorAll('[data-balloon]')];
  const celebration = document.getElementById('celebration');
  const giftBox = document.getElementById('gift-box');
  const motionButton = document.getElementById('motion-toggle');
  const canvas = document.getElementById('confetti-canvas');
  const context = canvas.getContext('2d');
  let confettiWidth = 0;
  let confettiHeight = 0;
  let particles = [];
  let confettiFrame = 0;
  let previousTime = 0;

  function measure() {
    // Keep the opening stable when a mobile browser hides/shows its address bar.
    if (Math.abs(window.innerHeight - viewportHeight) > 150 || !root.classList.contains('motion-ready')) {
      viewportHeight = window.innerHeight;
    }
    root.style.setProperty('--viewport-height', `${viewportHeight}px`);
    const r = celebration.getBoundingClientRect();
    confettiWidth = Math.max(1, r.width);
    confettiHeight = Math.max(1, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(confettiWidth * dpr);
    canvas.height = Math.round(confettiHeight * dpr);
    context?.setTransform(dpr, 0, 0, dpr, 0, 0);
    scheduleUpdate();
  }

  function updateMotionPreference() {
    root.dataset.motion = reduced ? 'off' : 'on';
    motionButton.setAttribute('aria-pressed', String(reduced));
    motionButton.textContent = reduced ? '모션 꺼짐' : '모션 켜짐';
    motionButton.setAttribute('aria-label', reduced ? '모션 켜기' : '모션 줄이기');
    if (reduced) clearConfetti();
    measure();
  }

  function updateScene() {
    frameRequested = false;
    const vh = window.innerHeight;
    const or = opening.getBoundingClientRect();
    const wr = welcome.getBoundingClientRect();
    const br = balloons.getBoundingClientRect();
    const cr = celebration.getBoundingClientRect();
    const gr = giftBox.getBoundingClientRect();
    celebrationVisible = cr.top < vh && cr.bottom > 0;
    if (reduced) {
      root.style.setProperty('--opening-progress', 0);
      root.style.setProperty('--flap-progress', 0);
      root.style.setProperty('--card-progress', 0);
      envelope.classList.remove('is-open');
      openButton.disabled = false;
      openButton.style.pointerEvents = '';
      return;
    }
    const progress = clamp(-or.top / Math.max(1, or.height - document.querySelector('.opening-stage').offsetHeight));
    const fold = smooth((progress - .035) / .34);
    const card = smooth((progress - .18) / .65);
    root.style.setProperty('--opening-progress', progress.toFixed(4));
    root.style.setProperty('--flap-progress', fold.toFixed(4));
    root.style.setProperty('--card-progress', card.toFixed(4));
    envelope.classList.toggle('is-open', fold > .52);
    const opened = progress > .24;
    openButton.disabled = opened;
    openButton.style.pointerEvents = opened ? 'none' : '';
    welcome.style.setProperty('--garland-tilt', `${-2.4 + clamp((vh - wr.top) / (vh + wr.height)) * 4.5}deg`);
    const bp = clamp((vh - br.top) / (vh + br.height));
    balloonNodes.forEach((b, index) => {
      const speed = Number(b.dataset.balloon);
      const y = (.50 - bp) * vh * 1.42 * speed;
      const x = Math.sin(bp * Math.PI * 1.55 + index * 1.1) * 21;
      const tilt = Math.sin(bp * Math.PI * 1.2 + index) * 8;
      b.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${tilt.toFixed(2)}deg)`;
    });
    const gp = clamp((vh - gr.top) / (vh + gr.height));
    giftBox.style.setProperty('--gift-lift', `${-smooth(gp) * 17}px`);
    // Trigger only upon a scroll reveal, never an idle repeating loop.
    if (cr.top > vh * .98 || cr.bottom < -vh * .15) burstArmed = true;
    if (burstArmed && cr.top < vh * .52 && cr.bottom > vh * .30) {
      burstArmed = false;
      burst(false);
    }
    if (!celebrationVisible && particles.length) clearConfetti();
  }

  function scheduleUpdate() {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(updateScene);
  }

  const palette = ['#e7a6bf','#c4b4d9','#b3d1bd','#ead091','#d9b2aa','#adc9d1'];
  function burst(manual = false) {
    if (!context || reduced || document.hidden) return;
    const r = celebration.getBoundingClientRect();
    // A burst emerges from two drawn poppers, or the viewport's lower edge on first reveal.
    let originY = manual ? confettiHeight - 90 : clamp(window.innerHeight - r.top - 30, 220, confettiHeight - 60);
    particles = [];
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < 46; i++) {
        const speed = 230 + Math.random() * 350;
        const spread = Math.random() * .82 + .35;
        const direction = side === 0 ? 1 : -1;
        particles.push({
          x: side === 0 ? confettiWidth * .10 : confettiWidth * .90,
          y: originY,
          vx: direction * speed * Math.cos(spread) * .64,
          vy: -speed * Math.sin(spread) - 130,
          age: 0, life: 2.6 + Math.random() * 1.6,
          color: palette[(i + side * 2) % palette.length],
          w: 4 + Math.random() * 6, h: 8 + Math.random() * 8,
          rotation: Math.random() * 6.28, spin: (Math.random() - .5) * 9,
          streamer: i % 8 === 0, sway: Math.random() * 6.28
        });
      }
    }
    if (confettiFrame) cancelAnimationFrame(confettiFrame);
    previousTime = 0;
    confettiFrame = requestAnimationFrame(drawConfetti);
  }

  function drawConfetti(now) {
    confettiFrame = 0;
    if (!context || reduced || document.hidden || !celebrationVisible) { clearConfetti(); return; }
    const dt = previousTime ? Math.min((now - previousTime) / 1000, .034) : .016;
    previousTime = now;
    context.clearRect(0, 0, confettiWidth, confettiHeight);
    particles = particles.filter(p => p.age < p.life && p.y < confettiHeight + 35);
    for (const p of particles) {
      p.age += dt;
      p.vy += 245 * dt;
      p.vx *= Math.exp(-.23 * dt);
      p.x += (p.vx + Math.sin(p.age * 4 + p.sway) * 9) * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
      context.save();
      context.translate(p.x, p.y);
      context.rotate(p.rotation);
      context.globalAlpha = Math.min(.85, (p.life - p.age) * .9);
      context.strokeStyle = p.color;
      context.fillStyle = p.color;
      if (p.streamer) {
        context.lineWidth = 2.5;
        context.lineCap = 'round';
        context.beginPath();context.moveTo(-5,-13);context.bezierCurveTo(11,-16,-12,0,4,2);context.bezierCurveTo(13,7,-8,10,0,19);context.stroke();
      } else {
        const flip = .35 + .65 * Math.abs(Math.cos(p.age * 5 + p.sway));
        context.scale(flip, 1);
        context.beginPath();context.moveTo(-p.w / 2,-p.h / 2);context.lineTo(p.w / 2, -p.h / 2 + 1);context.lineTo(p.w / 2 - .8,p.h / 2);context.lineTo(-p.w / 2,p.h / 2 - .6);context.closePath();context.fill();
        // Tiny rubbed-out marks retain the same wax/crayon feel as the drawings.
        context.globalAlpha *= .45;context.strokeStyle = '#fffdf9';context.lineWidth = .75;
        context.beginPath();context.moveTo(-p.w / 2 + 1,-p.h / 3);context.lineTo(p.w / 2 - 1,-p.h / 4);context.moveTo(-p.w / 2 + 1,p.h / 5);context.lineTo(p.w / 2 - 1,p.h / 4);context.stroke();
      }
      context.restore();
    }
    if (particles.length) confettiFrame = requestAnimationFrame(drawConfetti);
  }
  function clearConfetti() {
    if (confettiFrame) cancelAnimationFrame(confettiFrame);
    confettiFrame = 0;particles = [];previousTime = 0;
    context?.clearRect(0,0,confettiWidth,confettiHeight);
  }

  openButton.addEventListener('click', () => {
    if (reduced) { welcome.scrollIntoView({behavior:'auto'}); return; }
    const y = opening.getBoundingClientRect().top + window.scrollY + opening.offsetHeight - document.querySelector('.opening-stage').offsetHeight;
    window.scrollTo({top:Math.round(y),behavior:'smooth'});
  });
  document.getElementById('celebrate-again').addEventListener('click', () => {
    celebrationVisible = true;
    if (reduced) {
      const button = document.getElementById('celebrate-again');
      button.textContent = '은세야, 생일 축하해!';
      return;
    }
    burst(true);
  });
  motionButton.hidden = false;
  motionButton.addEventListener('click', () => { manualMotion = true; reduced = !reduced; updateMotionPreference(); });
  reducedPreference.addEventListener?.('change', e => { if (!manualMotion) { reduced = e.matches; updateMotionPreference(); } });
  window.addEventListener('scroll', scheduleUpdate, {passive:true});
  window.addEventListener('resize', measure, {passive:true});
  window.addEventListener('orientationchange', () => { viewportHeight = window.innerHeight; measure(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearConfetti(); else scheduleUpdate(); });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }, {threshold:.08,rootMargin:'0px 0px 15px 0px'});
    document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
  } else document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'));

  const items = Array.isArray(window.EUNSE_MEDIA) ? window.EUNSE_MEDIA : [];
  if (typeof window.initPartyGallery === 'function') {
    gallery = window.initPartyGallery({container:document.getElementById('gift-gallery'),items});
    // Supports the gallery.json files supplied with earlier versions as well.
    if (!items.length && /^https?:$/.test(window.location.protocol)) {
      fetch('gallery.json', {cache:'no-store'}).then(r => r.ok ? r.json() : []).then(data => {
        if (Array.isArray(data) && data.length) gallery.setItems(data);
      }).catch(() => {});
    }
  }
  root.classList.add('motion-ready');
  root.style.setProperty('--viewport-height', `${viewportHeight}px`);
  updateMotionPreference();
  if (document.fonts?.ready) document.fonts.ready.then(measure);
})();
