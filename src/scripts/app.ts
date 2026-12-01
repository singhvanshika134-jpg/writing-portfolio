// One Lenis, one GSAP ticker, one init per page.
// Everything a page creates lives in a gsap.context + AbortController and is torn
// down on astro:before-swap, so View Transition navigations never leak triggers.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { reduced, finePointer, root, q, store } from './motion';
import { initHome } from './home';
import { initArticle, initLost } from './article';
import { initResume } from './resume';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------------------------------------------------------------- Lenis */
let lenis: Lenis | null = null;
export const getLenis = () => lenis;

function ensureLenis() {
  if (reduced()) return null;
  if (!lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  return lenis;
}

/* ---------------------------------------------------------------- cursor (persists across pages) */
let cursorReady = false;
function initCursor() {
  const el = q('.cursor');
  if (!el || reduced() || !finePointer()) return;
  root().classList.add('has-cursor');
  el.classList.remove('is-read', 'is-link', 'is-down');
  if (cursorReady) return;
  cursorReady = true;
  const dot = q('.cursor__dot', el)!;
  const ring = q('.cursor__ring', el)!;
  // the dot is the pointer; the ring follows with a little weight
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3' });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      el.classList.remove('is-hidden');
      const t = e.target as Element | null;
      const read = !!t?.closest?.('[data-cursor="read"]');
      el.classList.toggle('is-read', read);
      el.classList.toggle('is-link', !read && !!t?.closest?.('a, button, [role="button"], label, .portrait'));
    },
    { passive: true }
  );
  window.addEventListener('pointerdown', () => el.classList.add('is-down'), { passive: true });
  window.addEventListener('pointerup', () => el.classList.remove('is-down'), { passive: true });
  document.documentElement.addEventListener('mouseleave', () => el.classList.add('is-hidden'));
  window.addEventListener('blur', () => el.classList.add('is-hidden'));
}

/* ---------------------------------------------------------------- lifecycle */
let ctx: gsap.Context | null = null;
let ac: AbortController | null = null;
let teardown: Array<() => void> = [];

async function init() {
  const page = root().dataset.page;
  ac = new AbortController();
  ctx = gsap.context(() => {});
  const l = ensureLenis();
  initCursor();

  // Remember which card the reader came from so "Back to work" lands on it
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element)?.closest?.('a[data-card],a[data-back]') as HTMLAnchorElement | null;
      if (a) store.set('vs-return', a.dataset.card || a.dataset.back || '');
    },
    { signal: ac.signal }
  );

  const env = { ctx, signal: ac.signal, lenis: l, onTeardown: (fn: () => void) => teardown.push(fn) };
  if (page === 'home') await initHome(env);
  else if (page === 'article') initArticle(env);
  else if (page === '404') initLost(env);
  else if (page === 'resume') initResume(env);
  else if (l) l.start();

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

function destroy() {
  ac?.abort();
  teardown.forEach((fn) => { try { fn(); } catch { /* noop */ } });
  teardown = [];
  ctx?.revert();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  ctx = null;
  ac = null;
}

document.addEventListener('astro:page-load', () => { init(); });
document.addEventListener('astro:before-preparation', () => { lenis?.stop(); });
document.addEventListener('astro:before-swap', destroy);
document.addEventListener('astro:after-swap', () => {
  lenis?.resize();
  lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
});

export type Env = { ctx: gsap.Context; signal: AbortSignal; lenis: Lenis | null; onTeardown: (fn: () => void) => void };
