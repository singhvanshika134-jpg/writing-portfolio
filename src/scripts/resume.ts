import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { Env } from './app';
import { ease, dur, reduced, q, qa } from './motion';

export function initResume(env: Env) {
  const { ctx, signal, lenis } = env;
  lenis?.start();
  q('[data-print]')?.addEventListener('click', () => window.print(), { signal });
  if (reduced()) return;

  ctx.add(() => {
    // masthead
    const name = q('.rz-name');
    if (name) {
      const s = SplitText.create(name, { type: 'chars', charsClass: 'ch', mask: 'chars', aria: 'auto' });
      gsap.from(s.chars, { yPercent: 110, duration: 1.2, ease: ease.out, stagger: 0.035, delay: 0.15 });
    }
    gsap.from('[data-rz-fade]', { autoAlpha: 0, y: 18, duration: dur.l, ease: ease.out, stagger: 0.12, delay: 0.5 });
    gsap.from('.rz-contact li', { autoAlpha: 0, y: 12, duration: dur.m, ease: ease.out, stagger: 0.06, delay: 0.75 });

    // section titles: line reveal + rule draw
    qa('.rz-sec').forEach((sec) => {
      const t = q('.rz-title', sec);
      if (t) {
        const s = SplitText.create(t, { type: 'lines', linesClass: 'ln', mask: 'lines', aria: 'auto' });
        gsap.from(s.lines, { yPercent: 105, duration: 1.1, ease: ease.out, scrollTrigger: { trigger: sec, start: 'top 82%' } });
      }
    });

    // experience: the rail draws as you read; the big date rolls to each job
    const timeline = q('.rz-timeline');
    const jobs = qa('.rz-job');
    if (timeline) {
      gsap.to('.rz-rail__fill', {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.rz-rail', start: 'top 62%', end: 'bottom 62%', scrub: 0.3 },
      });
    }
    // The big date: one source of truth (scroll position), so fast scrolls, reversals
    // and jumps can never leave two dates showing or the wrong one parked.
    const months = qa('.rz-when__month > span');
    const years = qa('.rz-when__year > span');
    const sets = [months, years];
    let current = 0;
    sets.forEach((set) => set.forEach((el, i) => gsap.set(el, { y: 0, yPercent: i === 0 ? 0 : 110, visibility: 'visible' })));
    const show = (to: number) => {
      if (to === current) return;
      const dir = to > current ? 1 : -1;
      const from = current;
      current = to;
      sets.forEach((set) => {
        set.forEach((el, i) => {
          if (i === to) gsap.fromTo(el, { yPercent: 110 * dir }, { yPercent: 0, duration: 0.65, ease: ease.out, overwrite: true });
          else if (i === from) gsap.to(el, { yPercent: -110 * dir, duration: 0.65, ease: ease.out, overwrite: true });
          else gsap.set(el, { yPercent: 110, overwrite: true });
        });
      });
    };
    const activeJob = () => {
      const line = window.innerHeight * 0.62;
      let idx = 0;
      jobs.forEach((job, i) => { if (job.getBoundingClientRect().top <= line) idx = i; });
      return idx;
    };
    if (timeline) {
      ScrollTrigger.create({
        trigger: timeline, start: 'top bottom', end: 'bottom top',
        onUpdate: () => {
          const idx = activeJob();
          show(idx);
          jobs.forEach((job, i) => job.classList.toggle('is-on', job.getBoundingClientRect().top <= window.innerHeight * 0.62 && i <= idx));
        },
        onRefresh: () => show(activeJob()),
      });
    }
    jobs.forEach((job) => {
      gsap.from(job.children, {
        autoAlpha: 0, y: 36, duration: dur.l, ease: ease.out, stagger: 0.07,
        scrollTrigger: { trigger: job, start: 'top 80%' },
      });
    });

    // education: cards rise, illustrations draw themselves, the score counts in
    qa('[data-rz-card]').forEach((card) => {
      gsap.from(card, { autoAlpha: 0, y: 48, duration: dur.l, ease: ease.out, scrollTrigger: { trigger: card, start: 'top 85%' } });
      const frame = q('.rz-school__frame', card);
      const img = frame?.querySelector('img');
      if (frame) gsap.fromTo(frame, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: ease.inOut, scrollTrigger: { trigger: card, start: 'top 80%' } });
      if (img) gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    qa('[data-count]').forEach((el) => {
      const o = { v: 0 };
      const n = +el.dataset.count!;
      el.textContent = '0';
      gsap.to(o, { v: n, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: el, start: 'top 90%' } });
    });

    // lists: staggered arrivals, icons pop (micro-UI only)
    qa('[data-rz-stagger]').forEach((list) => {
      if (list.classList.contains('rz-contact')) return;
      const items = [...list.children] as HTMLElement[];
      gsap.from(items, { autoAlpha: 0, y: 24, duration: dur.m, ease: ease.out, stagger: 0.06, scrollTrigger: { trigger: list, start: 'top 86%' } });
      const ic = items.map((i) => i.querySelector('.rz-ico, .rz-interest__ico')).filter(Boolean);
      gsap.from(ic, { scale: 0.4, duration: 0.6, ease: ease.overshoot, stagger: 0.06, delay: 0.15, scrollTrigger: { trigger: list, start: 'top 86%' } });
    });
  });
}
