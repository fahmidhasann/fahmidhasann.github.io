/* Lab — small, dependency-free behaviour.
   Entrances, parallax and the nav hairline live in assets/fx.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const smooth = () => (reduce.matches ? 'auto' : 'smooth');

  /* Year */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* Back to top */
  $$('[data-to-top]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: smooth() });
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  }));

  /* Local nav: hairline once it sticks, and the sections panel on small screens */
  const lnav = document.getElementById('lnav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (lnav) {
    let stuck = null;
    const onScroll = () => {
      const s = lnav.getBoundingClientRect().top <= 0 && window.scrollY > 0;
      if (s !== stuck) { stuck = s; lnav.classList.toggle('is-stuck', s); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  const setMenu = (open) => {
    if (!lnav || !toggle) return;
    lnav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close sections menu' : 'Open sections menu');
  };
  if (lnav && toggle && menu) {
    let openY = 0;
    toggle.addEventListener('click', () => {
      openY = window.scrollY;
      setMenu(!lnav.classList.contains('is-open'));
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', (e) => {
      if (lnav.classList.contains('is-open') && !lnav.contains(e.target)) setMenu(false);
    });
    window.addEventListener('scroll', () => {
      if (lnav.classList.contains('is-open') && Math.abs(window.scrollY - openY) > 80) setMenu(false);
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lnav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  /* Active section in the local nav */
  const navLinks = $$('.lnav-menu a[href^="#"]');
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = navLinks.find((a) => a.getAttribute('href') === '#' + entry.target.id);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach((a) => { a.classList.toggle('is-active', a === link); if (a === link) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        } else if (link.classList.contains('is-active') && entry.boundingClientRect.top > 0 && entry.target === sections[0]) {
          link.classList.remove('is-active'); link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* Rails: paddle buttons with a disabled state at each end */
  $$('[data-rail]').forEach((rail) => {
    const controls = document.querySelector(`[data-rail-controls="${rail.dataset.rail}"]`);
    if (!controls) return;
    const [prev, next] = controls.querySelectorAll('button');
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
      controls.hidden = max <= 0;
    };
    const step = () => {
      const item = rail.querySelector(':scope > li');
      const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
      return item ? item.getBoundingClientRect().width + gap : rail.clientWidth * 0.8;
    };
    [prev, next].forEach((b) => b.addEventListener('click', () => {
      rail.scrollBy({ left: Number(b.dataset.dir) * step(), behavior: smooth() });
    }));
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('load', update);
    update();
  });

  /* Course stats count up once, when the tile comes into view */
  const featured = document.getElementById('project-transformer-course');
  const stats = $$('.stats strong');
  if (featured && stats.length && root.classList.contains('m-on') && 'IntersectionObserver' in window) {
    const targets = stats.map((s) => Number(s.textContent.trim()) || 0);
    stats.forEach((s, i) => { if (targets[i]) s.textContent = '0'; });
    const run = () => {
      const t0 = performance.now(), dur = 1100;
      const tick = (now) => {
        const p = Math.min(1, Math.max(0, (now - t0) / dur));
        const e = 1 - Math.pow(1 - p, 3);
        stats.forEach((s, i) => { if (targets[i]) s.textContent = String(Math.round(targets[i] * e)); });
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setTimeout(run, 250);
    }, { threshold: 0.35 });
    io.observe($('.stats', featured));
  }

  /* Attention picture: pick any word to see where it looks */
  initAttention();

  function initAttention() {
    const svg = $('.attn-art');
    if (!svg) return;
    const wordEls = $$('.attn-word', svg);
    const arcsG = $('.attn-arcs', svg);
    const hit = $('.attn-hit', svg);
    const focus = $('.attn-focus', svg);
    const caption = $('.attn-caption', svg);
    if (!wordEls.length || !arcsG || !hit || !focus || !caption) return;
    const words = wordEls.map((w) => w.textContent);
    const xs = wordEls.map((w) => Number(w.getAttribute('x')));
    // rows: The cat ate the fish because it was hungry
    const W = {
      The:     [0, .58, .08, .04, .1, .03, .07, .03, .07],
      cat:     [.22, 0, .36, .05, .14, .04, .07, .03, .09],
      ate:     [.04, .4, 0, .08, .38, .03, .02, .02, .03],
      the:     [.12, .04, .1, 0, .6, .04, .03, .03, .04],
      fish:    [.04, .14, .42, .28, 0, .05, .03, .02, .02],
      because: [.03, .1, .26, .03, .1, 0, .08, .12, .28],
      it:      [.05, .62, .06, .04, .09, .05, 0, .04, .05],
      was:     [.02, .1, .04, .02, .04, .08, .34, 0, .36],
      hungry:  [.03, .44, .1, .02, .04, .08, .14, .15, 0]
    };
    const ns = 'http://www.w3.org/2000/svg';
    const base = 181;
    let current = words.indexOf('it');

    const hint = document.createElement('p');
    hint.className = 'attn-hint';
    hint.innerHTML = '<span aria-hidden="true">↳</span> Tap any word to see where it looks';
    svg.insertAdjacentElement('afterend', hint);

    const pill = (rect, i) => {
      let w = 30;
      try { w = Math.max(30, wordEls[i].getBBox().width + 18); } catch (e) { /* not rendered yet */ }
      rect.setAttribute('x', (xs[i] - w / 2).toFixed(1));
      rect.setAttribute('width', w.toFixed(1));
    };

    const draw = (fi, animate) => {
      current = fi;
      const row = W[words[fi]] || [];
      let best = 0, bestW = -1;
      row.forEach((w, j) => { if (j !== fi && w > bestW) { bestW = w; best = j; } });
      const order = row.map((w, j) => [w, j]).filter(([, j]) => j !== fi).sort((a, b) => a[0] - b[0]);
      arcsG.textContent = '';
      order.forEach(([w, j], k) => {
        const fx = xs[fi], tx = xs[j];
        const cyv = (base - 0.773 * Math.abs(fx - tx)).toFixed(1);
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', `M${fx} ${base} C${fx} ${cyv} ${tx} ${cyv} ${tx} ${base}`);
        path.setAttribute('pathLength', '1');
        path.setAttribute('class', 'attn-arc' + (j === best ? ' attn-arc-strong' : ''));
        path.setAttribute('stroke-width', (1.2 + w * 7.5).toFixed(2));
        if (j !== best) path.setAttribute('stroke-opacity', Math.min(.75, .22 + w * 1.4).toFixed(2));
        path.style.transitionDelay = `${k * 0.06}s`;
        arcsG.appendChild(path);
      });
      wordEls.forEach((el, i) => {
        el.classList.toggle('attn-word-focus', i === fi);
        el.classList.toggle('attn-word-hit', i === best);
        el.setAttribute('aria-pressed', String(i === fi));
      });
      pill(focus, fi);
      pill(hit, best);
      caption.textContent = '';
      const t = (s, cls) => {
        const ts = document.createElementNS(ns, 'tspan');
        if (cls) ts.setAttribute('class', cls);
        ts.textContent = s;
        caption.appendChild(ts);
      };
      t(`“${words[fi]}”`, 'attn-caption-hit');
      t(' pays the most attention to ');
      t(`“${words[best]}”`, 'attn-caption-hit');
      if (animate && root.classList.contains('m-on')) {
        arcsG.classList.add('is-redraw');
        void arcsG.getBoundingClientRect();
        requestAnimationFrame(() => requestAnimationFrame(() => arcsG.classList.remove('is-redraw')));
      }
    };

    wordEls.forEach((el, i) => {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `Show attention from “${words[i]}”`);
      el.classList.add('attn-pick');
      const go = () => { if (i !== current) draw(i, true); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + wordEls.length) % wordEls.length;
          wordEls[n].focus(); draw(n, true);
        }
      });
      if (fine) el.addEventListener('pointerenter', go);
      // a generous, invisible tap area around each word (the words are small on phones)
      const left = i ? (xs[i - 1] + xs[i]) / 2 : xs[i] - 22;
      const right = i < xs.length - 1 ? (xs[i] + xs[i + 1]) / 2 : xs[i] + 30;
      const pad = document.createElementNS(ns, 'rect');
      pad.setAttribute('class', 'attn-tap');
      pad.setAttribute('x', left.toFixed(1));
      pad.setAttribute('y', '168');
      pad.setAttribute('width', (right - left).toFixed(1));
      pad.setAttribute('height', '50');
      pad.setAttribute('aria-hidden', 'true');
      pad.addEventListener('click', go);
      if (fine) pad.addEventListener('pointerenter', go);
      el.parentNode.insertBefore(pad, wordEls[0]);
    });
    /* Re-measure the pills once the web font has loaded */
    draw(current, false);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { pill(focus, current); draw(current, false); });
  }

  /* Contact form → Web3Forms */
  const form = document.getElementById('contactForm');
  const result = document.getElementById('formResult');
  if (form && result) {
    const say = (msg, kind) => { result.textContent = msg; result.className = 'form-result' + (kind ? ' is-' + kind : ''); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let firstBad = null;
      form.querySelectorAll('[required]').forEach((f) => {
        const bad = !f.value.trim() || (f.type === 'email' && !f.checkValidity());
        f.setAttribute('aria-invalid', String(bad));
        if (bad && !firstBad) firstBad = f;
      });
      if (firstBad) { say('Please add your name, a working email and a message.', 'error'); firstBad.focus(); return; }
      if (form.botcheck && form.botcheck.checked) return;

      const btn = form.querySelector('.form-submit');
      const label = btn.querySelector('.btn-label');
      btn.disabled = true; form.setAttribute('aria-busy', 'true'); label.textContent = 'Sending…'; say('');
      try {
        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(data.message || 'Submission failed');
        form.reset();
        form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
        say("Thank you. Your message is on its way, and I'll write back soon.", 'ok');
      } catch {
        say("Sorry, that didn't go through. Please email me directly instead.", 'error');
      } finally {
        btn.disabled = false; form.setAttribute('aria-busy', 'false'); label.textContent = 'Send message';
      }
    });
  }
})();
