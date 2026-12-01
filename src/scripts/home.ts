import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { Env } from './app';
import { ease, dur, stagger, reduced, finePointer, isMobile, root, q, qa, wait, store } from './motion';

/* ==========================================================================
   Home
   ========================================================================== */
export async function initHome(env: Env) {
  const { ctx, signal, lenis } = env;
  const rm = reduced();
  const html = root();
  const playIntro = html.classList.contains('intro');
  const hashId = location.hash.startsWith('#w-') ? location.hash.slice(3) : null;
  const returnId = hashId || store.get('vs-return');
  store.del('vs-return');

  lenis?.stop();

  // 1. Portrait ink (WebGL on desktop, CSS ink everywhere else) — starts loading immediately
  const ink = startInk(env, playIntro && !returnId);

  // 2. Scroll choreography — each section set up in its own task so no single long task blocks input
  ctx.add(() => fall(env));
  for (const setup of [() => about(), () => band(env), () => stack(), () => contact(env)]) {
    await yieldTask();
    if (signal.aborted) return;
    ctx.add(setup);
  }

  // 3. Loader → intro
  const loaderDone = runLoader([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    decode(q<HTMLImageElement>('[data-hero-img]')),
    decode(q<HTMLImageElement>('[data-about-img]')),
    ink.ready,
    wait(1200),
  ]);
  await loaderDone;

  if (playIntro && !returnId) ctx.add(() => intro());
  else {
    html.classList.remove('intro');
    gsap.set('.nav', { autoAlpha: 1 });
  }

  ScrollTrigger.refresh();

  if (returnId) {
    const el = document.getElementById(`w-${returnId}`);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(el).top || '0');
      window.scrollTo(0, top);
      lenis?.scrollTo(top, { immediate: true, force: true });
    }
  }
  lenis?.start();

  // In-page nav: land where each section actually "arrives"
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element)?.closest?.('a[data-scroll]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.hash.slice(1);
      let y: number | null = null;
      if (id === 'about') y = ScrollTrigger.getById('fall')?.end ?? null;
      else if (id === 'contact') y = ScrollTrigger.getById('contact')?.end ?? null;
      const target = document.getElementById(id);
      if (y == null && target) y = target.getBoundingClientRect().top + window.scrollY;
      if (y == null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(y, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else window.scrollTo(0, y);
      history.replaceState(history.state, '', `#${id}`);
    },
    { signal }
  );
}

const yieldTask = () => new Promise<void>((r) => setTimeout(r, 0));

const decode = (img: HTMLImageElement | null) =>
  img ? (img.complete ? img.decode().catch(() => {}) : new Promise<void>((r) => { img.addEventListener('load', () => img.decode().catch(() => {}).then(() => r()), { once: true }); img.addEventListener('error', () => r(), { once: true }); })) : Promise.resolve();

/* ---------------------------------------------------------------- loader: ink lights */
async function runLoader(milestones: Promise<unknown>[]) {
  const el = q('.loader');
  const html = root();
  if (!el || html.classList.contains('seen') || getComputedStyle(el).display === 'none') {
    // Still wait for the essentials so the intro isn't janky
    await Promise.race([Promise.all(milestones.slice(0, 2)), wait(1500)]);
    return;
  }
  const lights = qa('.loader__light', el);
  let lit = 0;
  const light = () => { if (lit < lights.length) lights[lit++].classList.add('is-on'); };
  const all = Promise.all(milestones.map((p) => Promise.resolve(p).catch(() => {}).then(light)));
  await Promise.race([all, wait(4000)]);
  while (lit < lights.length) { light(); await wait(110); }
  await wait(350);
  store.set('vs-seen', '1');

  if (reduced()) {
    await gsap.to(el, { autoAlpha: 0, duration: 0.5, ease: 'none' });
    el.remove();
    return;
  }
  // Lights out — every dot goes dark on the same frame
  el.classList.add('is-out');
  await wait(260);
  gsap.to(el, {
    clipPath: 'inset(0% 0% 100% 0%)',
    duration: dur.l,
    ease: ease.inOut,
    onComplete: () => el.remove(),
  });
  await wait(dur.l * 1000 * 0.35);
}

/* ---------------------------------------------------------------- intro */
function activeName() {
  return qa<SVGSVGElement>('svg.name').find((s) => getComputedStyle(s).display !== 'none') ?? null;
}

// Interpolate two path strings with identical command structure (same glyph, two weights)
function pathLerp(a: string, b: string) {
  const re = /-?\d+(?:\.\d+)?/g;
  const na = a.match(re)?.map(Number) ?? [];
  const nb = b.match(re)?.map(Number) ?? [];
  const parts = b.split(re);
  const ok = na.length === nb.length && a.replace(re, '#') === b.replace(re, '#');
  if (!ok) return (_t: number) => b;
  return (t: number) => {
    let s = parts[0];
    for (let i = 0; i < nb.length; i++) s += (na[i] + (nb[i] - na[i]) * t).toFixed(1) + parts[i + 1];
    return s;
  };
}

function nameRise(svg: SVGSVGElement) {
  const lines = qa<SVGGElement>('.name__line', svg);
  lines.forEach((g) => g.setAttribute('clip-path', g.dataset.clip!));
  const tl = gsap.timeline({ onComplete: () => lines.forEach((g) => g.removeAttribute('clip-path')) });
  const wghtEase = gsap.parseEase('power2.inOut');
  qa<SVGPathElement>('.name__l', svg).forEach((p, i) => {
    const final = p.getAttribute('d')!;
    const lerp = pathLerp(p.dataset.light!, final);
    const drop = +p.dataset.cap! + 120;
    const o = { t: 0 };
    const set = () => {
      p.setAttribute('transform', `translate(0 ${((1 - o.t) * drop).toFixed(1)})`);
      p.setAttribute('d', o.t >= 1 ? final : lerp(wghtEase(Math.min(1, o.t * 1.08))));
    };
    set();
    tl.to(o, { t: 1, duration: 1.25, ease: ease.out, onUpdate: set, onComplete: () => { p.removeAttribute('transform'); p.setAttribute('d', final); } }, i * stagger.char);
  });
  return tl;
}

function intro() {
  const html = root();
  const frame = q('.portrait__frame');
  const sweep = q('.portrait__sweep');
  const svg = activeName();
  const tl = gsap.timeline({ defaults: { ease: ease.out } });

  // 1. The lift — "she looks up"
  if (frame) {
    tl.fromTo(
      frame,
      { transformPerspective: 1200, rotateX: 8, yPercent: 6, scale: 1.12, filter: 'blur(10px) saturate(0)' },
      { rotateX: 0, yPercent: 0, scale: 1, filter: 'blur(0px) saturate(1)', duration: 1.9, clearProps: 'filter' },
      0
    );
  }
  if (sweep) tl.fromTo(sweep, { xPercent: -120 }, { xPercent: 120, duration: 1.6, ease: 'power2.inOut' }, 0.6);

  // 2. The name — letters rise from the baseline, the weight settles as each lands
  if (svg) tl.add(nameRise(svg), 0.35);

  // 3. Nav last
  tl.fromTo('.nav', { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: dur.m }, 1.45);

  html.classList.remove('intro');
  return tl;
}

/* ---------------------------------------------------------------- fall: zoom through the "I" */
function fall(env: Env) {
  const fallEl = q('.fall');
  const hero = q('.hero');
  const lead = q('.about-intro__lead');
  const label = q('.about-intro__label');
  if (!fallEl || !hero) return;

  if (reduced()) {
    // Crossfade only
    if (lead) gsap.fromTo([label, lead], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: 'none', scrollTrigger: { trigger: lead, start: 'top 80%' } });
    return;
  }

  let svg: SVGSVGElement | null = null;
  let vb = [0, 0, 1, 1];
  let ox = 0, oy = 0, k0 = 1, tx0 = 0, ty0 = 0, P = { x: 0, y: 0 }, W = 1, H = 1, sEnd = 60;

  const measure = () => {
    qa<SVGSVGElement>('svg.name').forEach((s) => s.setAttribute('viewBox', s.dataset.vb!));
    svg = activeName();
    if (!svg) return;
    vb = svg.dataset.vb!.split(' ').map(Number);
    ox = +svg.dataset.ox!;
    oy = +svg.dataset.oy!;
    const stem = +svg.dataset.stem!;
    W = svg.clientWidth;
    H = svg.clientHeight;
    k0 = Math.min(W / vb[2], H / vb[3]);
    tx0 = (W - vb[2] * k0) / 2;
    ty0 = H - vb[3] * k0;
    P = { x: tx0 + (ox - vb[0]) * k0, y: ty0 + (oy - vb[1]) * k0 };
    // Scale until the stem is wider than the screen (and taller, accounting for serifs)
    const sCover = Math.max((W * 1.05) / (stem * k0), (H * 1.1) / (1400 * 0.62 * k0));
    sEnd = Math.max(60, sCover * 1.35);
  };
  const toCentre = gsap.parseEase('power2.inOut');
  const setZoom = (t: number) => {
    if (!svg) return;
    const s = Math.pow(sEnd, t);
    const c = toCentre(Math.min(1, t * 1.25));
    const Qx = P.x + (W / 2 - P.x) * c;
    const Qy = P.y + (H / 2 - P.y) * c;
    const k = k0 * s;
    const x = ox - (Qx - tx0) / k;
    const y = oy - (Qy - ty0) / k;
    svg.setAttribute('viewBox', `${x.toFixed(3)} ${y.toFixed(3)} ${(vb[2] / s).toFixed(3)} ${(vb[3] / s).toFixed(3)}`);
  };

  const z = { t: 0 };
  gsap.set([label, lead], { autoAlpha: 0 });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'fall',
      trigger: fallEl,
      start: 'top top',
      end: () => `+=${window.innerHeight * (isMobile() ? 1.7 : 2.5)}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onRefreshInit: () => svg?.setAttribute('viewBox', svg.dataset.vb!),
      onRefresh: () => { measure(); setZoom(z.t); },
    },
  });
  measure();

  tl.to('.portrait', { yPercent: -28, autoAlpha: 0, duration: 0.15 }, 0)
    .to(['.nav__links', '.nav__mail'], { opacity: 0.25, duration: 0.1 }, 0)
    .to(z, { t: 1, duration: 0.75, onUpdate: () => setZoom(z.t) }, 0.15)
    .to(hero, { autoAlpha: 0, duration: 0.01 }, 0.9)
    .fromTo(label, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.9)
    .fromTo(lead, { autoAlpha: 0, yPercent: 14 }, { autoAlpha: 1, yPercent: 0, duration: 0.1, ease: 'power2.out' }, 0.9)
    .to(['.nav__links', '.nav__mail'], { opacity: 1, duration: 0.06 }, 0.92)
    .to({}, { duration: 0.0001 }, 1);

  env.onTeardown(() => qa<SVGSVGElement>('svg.name').forEach((s) => s.setAttribute('viewBox', s.dataset.vb!)));
}

/* ---------------------------------------------------------------- about: reading as you scroll */
function about() {
  const bio = q('[data-inkin]');
  const frame = q('.about__photo-frame');
  const img = frame?.querySelector('img');
  const mark = q('.about__mark');
  const counts = qa('[data-count]');

  if (reduced()) return;

  if (bio) {
    const split = SplitText.create(qa('p', bio), { type: 'words', wordsClass: 'w', aria: 'none' });
    gsap.fromTo(split.words, { opacity: 0.15 }, {
      opacity: 1, ease: 'none', stagger: 0.12,
      scrollTrigger: { trigger: bio, start: 'top 78%', end: 'bottom 52%', scrub: 0.6 },
    });
  }
  if (frame) {
    gsap.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: dur.xl, ease: ease.inOut,
      scrollTrigger: { trigger: frame, start: 'top 85%' },
    });
    if (img) gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  if (mark) gsap.fromTo(mark, { scaleY: 0 }, { scaleY: 1, duration: 2.2, ease: ease.inOut, scrollTrigger: { trigger: frame ?? mark, start: 'top 80%' } });

  counts.forEach((el) => {
    const n = +el.dataset.count!;
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, {
      v: n, duration: dur.xl, ease: 'power3.out',
      onUpdate: () => { el.textContent = String(Math.round(o.v)); },
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });
}

/* ---------------------------------------------------------------- sideways type band */
function band(env: Env) {
  const bandEl = q('.band');
  const track = q('.band__track');
  const row = track?.firstElementChild as HTMLElement | null;
  if (!bandEl || !track || !row || reduced()) return;

  let w = row.offsetWidth;
  let x = 0, dir = -1, skew = 0, visible = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(bandEl);
  const ro = new ResizeObserver(() => { w = row.offsetWidth; });
  ro.observe(row);
  const setX = gsap.quickSetter(track, 'x', 'px');
  const setSkew = gsap.quickSetter(track, 'skewX', 'deg');

  const tick = (_t: number, dt: number) => {
    if (!visible) return;
    const v = env.lenis?.velocity ?? 0;
    if (v > 0.2) dir = -1;
    else if (v < -0.2) dir = 1;
    const f = dt / 16.667;
    x += dir * (0.7 + Math.min(Math.abs(v), 80) * 0.32) * f;
    if (x <= -w) x += w;
    if (x > 0) x -= w;
    const target = gsap.utils.clamp(-9, 9, -v * 0.22);
    skew += (target - skew) * Math.min(1, 0.12 * f);
    setX(x);
    setSkew(skew);
  };
  gsap.ticker.add(tick);
  env.onTeardown(() => { gsap.ticker.remove(tick); io.disconnect(); ro.disconnect(); });
}

/* ---------------------------------------------------------------- selected work: the manuscript pile */
function stack() {
  if (reduced()) return;
  const items = qa('.stack__item');
  const followers: (HTMLElement | null)[] = [...items.slice(1), q('.contact-wrap')];
  items.forEach((item, i) => {
    const page = item.querySelector('.page');
    const next = followers[i];
    if (!page || !next) return;
    gsap.to(page, {
      scale: 0.92,
      '--dim': 0.42,
      ease: 'none',
      scrollTrigger: {
        trigger: next,
        start: 'top bottom',
        end: () => (next.classList.contains('contact-wrap') ? 'top top' : `top ${Math.round(window.innerHeight * 0.14)}px`),
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  });
}

/* ---------------------------------------------------------------- contact: the last page becomes the sheet */
function contact(env: Env) {
  const wrap = q('.contact-wrap');
  const sheet = q('.contact');
  if (!wrap || !sheet) return;
  const rm = reduced();

  // Card geometry identical to the 7th page of the pile
  const geom = () => {
    const W = window.innerWidth, H = window.innerHeight;
    const m = isMobile();
    const gutter = Math.min(40, Math.max(16, W * 0.024));
    const n = qa('.stack__item').length;
    const top = H * (m ? 0.12 : 0.125) + n * H * (m ? 0.01 : 0.011);
    const h = Math.max(H * (m ? 0.72 : 0.75), m ? 420 : 460);
    const w = m ? W - 2 * gutter : Math.min(W * 0.8, 1500);
    const s = w / W;
    const inset = Math.max(0, (H - h / s) / 2);
    const y = top + h / 2 - H / 2;
    return { s, inset, y, r: 3 / s };
  };

  let open = rm;
  if (!rm) {
    gsap.set(sheet, { transformOrigin: '50% 50%', clipPath: 'none' });
    gsap.timeline({
      scrollTrigger: {
        id: 'contact',
        trigger: wrap,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => { const o = self.progress > 0.72; if (o && !open) measureChars(); open = o; },
      },
    })
      .fromTo(
        sheet,
        { scale: () => geom().s, y: () => geom().y, rotateX: 9, clipPath: () => `inset(${geom().inset}px 0px ${geom().inset}px 0px round ${geom().r}px)` },
        { scale: 1, y: 0, rotateX: 0, clipPath: 'inset(0px 0px 0px 0px round 0px)', ease: 'power2.inOut', duration: 0.7 }
      )
      .to({}, { duration: 0.3 });
    // Before the wrap reaches the top, the sheet slides up as a card (same as the pile)
    gsap.set(sheet, { scale: geom().s, y: geom().y, rotateX: 9, clipPath: `inset(${geom().inset}px 0px ${geom().inset}px 0px round ${geom().r}px)` });
  }

  /* email: proximity wave + click to copy */
  const btn = q<HTMLButtonElement>('.email');
  const chars = qa('.email__c');
  const toastDot = q('.toast__dot');
  const toastText = q('.toast__text');
  const hint = q('[data-hint]');
  let centers: { x: number; y: number }[] = [];
  const cur = chars.map(() => 0);
  const measureChars = () => {
    centers = chars.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + window.scrollY };
    });
  };
  let px = -9999, py = -9999;
  if (!rm && finePointer()) {
    window.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; }, { passive: true, signal: env.signal });
    window.addEventListener('resize', () => { if (open) measureChars(); }, { signal: env.signal });
    const tick = () => {
      if (!open || !centers.length) return;
      const sigma = Math.max(90, window.innerWidth * 0.075);
      const sy = window.scrollY;
      for (let i = 0; i < chars.length; i++) {
        const dx = px - centers[i].x, dy = py - (centers[i].y - sy);
        const target = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
        const v = cur[i] + (target - cur[i]) * 0.14;
        if (Math.abs(v - cur[i]) < 0.0005) continue;
        cur[i] = v;
        chars[i].style.setProperty('--w', (340 + v * 440).toFixed(0));
        chars[i].style.setProperty('--s', (30 + v * 70).toFixed(0));
      }
    };
    gsap.ticker.add(tick);
    env.onTeardown(() => gsap.ticker.remove(tick));
  }

  if (hint && !finePointer()) hint.textContent = 'Tap to copy';
  let typing: gsap.core.Timeline | null = null;
  btn?.addEventListener(
    'click',
    async () => {
      const email = btn.dataset.email!;
      try { await navigator.clipboard.writeText(email); }
      catch {
        const t = document.createElement('textarea');
        t.value = email; t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
      }
      btn.classList.add('is-copied');
      if (hint) hint.hidden = true;
      typing?.kill();
      const word = 'Copied.';
      const o = { n: 0 };
      typing = gsap.timeline({ onComplete: () => { btn.classList.remove('is-copied'); } })
        .fromTo(toastDot, { scale: 0 }, { scale: 1, duration: rm ? 0 : 0.45, ease: ease.overshoot }, 0)
        .to(o, { n: word.length, duration: rm ? 0 : word.length * 0.055, ease: 'none', onUpdate: () => { if (toastText) toastText.textContent = word.slice(0, Math.round(o.n)); } }, 0.05)
        .to({}, { duration: 2.2 })
        .to(toastDot, { scale: 0, duration: 0.25 })
        .call(() => { if (toastText) toastText.textContent = ''; if (hint) hint.hidden = false; });
    },
    { signal: env.signal }
  );

  /* clock */
  const clock = q('[data-clock]');
  if (clock) {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const t = () => { clock.textContent = f.format(new Date()); };
    t();
    const id = window.setInterval(t, 1000);
    env.onTeardown(() => clearInterval(id));
  }

  /* signature line-draw */
  const sig = q<SVGPathElement>('.signature path');
  if (sig) {
    if (rm) gsap.set(sig, { strokeDasharray: 1, strokeDashoffset: 0, fill: 'currentColor' });
    else {
      gsap.set(sig, { strokeDasharray: 1, strokeDashoffset: 1, fill: 'rgba(215,38,30,0)' });
      gsap.timeline({ scrollTrigger: { trigger: '.signature', start: 'top 95%' } })
        .to(sig, { strokeDashoffset: 0, duration: 2.8, ease: 'power2.inOut' })
        .to(sig, { fill: 'rgba(215,38,30,1)', duration: 0.8, ease: 'none' }, '-=0.6');
    }
  }
}

/* ---------------------------------------------------------------- portrait ink */
function startInk(env: Env, bloom: boolean): { ready: Promise<void> } {
  const fig = q('.portrait');
  if (!fig) return { ready: Promise.resolve() };
  const wantGL = !reduced() && finePointer() && window.innerWidth >= 1024 && !!window.WebGLRenderingContext;
  if (wantGL) {
    const ready = import('./ink')
      .then(({ createInk }) => createInk(fig, '/tex/portrait.jpg'))
      .then((inst) => { env.onTeardown(inst.destroy); })
      .catch(() => cssInk(env, fig, false));
    return { ready: ready.then(() => {}) };
  }
  const ready = decode(q<HTMLImageElement>('.portrait__colour')).then(() => cssInk(env, fig, bloom && !reduced()));
  return { ready };
}

// Colour revealed through a soft circular ink mask: automatic bloom + drag to reveal
function cssInk(env: Env, fig: HTMLElement, bloom: boolean) {
  const colour = q('.portrait__colour', fig);
  if (!colour || reduced()) return;
  const st = { x: 50, y: 38, r: 0 };
  const apply = () => {
    colour.style.setProperty('--x', `${st.x}%`);
    colour.style.setProperty('--y', `${st.y}%`);
    colour.style.setProperty('--r', `${st.r}%`);
  };
  apply();
  if (bloom) {
    gsap.timeline({ delay: 1.6, onUpdate: apply })
      .to(st, { r: 78, duration: 2.6, ease: 'power2.inOut' }, 0)
      .to(st, { x: 58, y: 46, duration: 2.6, ease: 'sine.inOut' }, 0)
      .to(st, { x: 44, y: 34, duration: 2.2, ease: 'sine.inOut' })
      .to(st, { r: 0, duration: 2.6, ease: 'power2.inOut' }, '-=0.6');
  }
  let dragging = false;
  const move = (e: PointerEvent) => {
    const r = fig.getBoundingClientRect();
    st.x = ((e.clientX - r.left) / r.width) * 100;
    st.y = ((e.clientY - r.top) / r.height) * 100;
    apply();
  };
  fig.addEventListener('pointerdown', (e) => { dragging = true; move(e); gsap.to(st, { r: 46, duration: 0.6, ease: ease.soft, onUpdate: apply, overwrite: 'auto' }); }, { signal: env.signal });
  fig.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !dragging) {
      // desktop without WebGL: hover reveals
      move(e);
      if (st.r < 30) gsap.to(st, { r: 36, duration: 0.6, ease: ease.soft, onUpdate: apply, overwrite: 'auto' });
      return;
    }
    if (dragging) move(e);
  }, { signal: env.signal });
  const end = () => { dragging = false; gsap.to(st, { r: 0, duration: 2.2, ease: 'power2.inOut', onUpdate: apply, overwrite: 'auto' }); };
  fig.addEventListener('pointerup', end, { signal: env.signal });
  fig.addEventListener('pointercancel', end, { signal: env.signal });
  fig.addEventListener('pointerleave', end, { signal: env.signal });
}
