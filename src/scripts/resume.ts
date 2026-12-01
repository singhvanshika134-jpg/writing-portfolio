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
      const s = SplitText.create(name, { type: 'chars', mask: 'chars', aria: 'auto' });
      gsap.from(s.chars, { yPercent: 110, duration: 1.2, ease: ease.out, stagger: 0.035, delay: 0.15 });
    }
    gsap.from('[data-rz-fade]', { autoAlpha: 0, y: 18, duration: dur.l, ease: ease.out, stagger: 0.12, delay: 0.5 });
    gsap.from('.rz-contact li', { autoAlpha: 0, y: 12, duration: dur.m, ease: ease.out, stagger: 0.06, delay: 0.75 });

    // section titles: line reveal + rule draw
    qa('.rz-sec').forEach((sec) => {
      const t = q('.rz-title', sec);
      if (t) {
        const s = SplitText.create(t, { type: 'lines', mask: 'lines', aria: 'auto' });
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
    const months = qa('.rz-when__month > span');
    const years = qa('.rz-when__year > span');
    let current = 0;
    const roll = (to: number) => {
      if (to === current) return;
      const dir = to > current ? 1 : -1;
      [months, years].forEach((set) => {
        gsap.to(set[current], { yPercent: -110 * dir, duration: 0.7, ease: ease.out, overwrite: true });
        gsap.fromTo(set[to], { yPercent: 110 * dir }, { yPercent: 0, duration: 0.7, ease: ease.out, overwrite: true });
      });
      current = to;
    };
    jobs.forEach((job, i) => {
      gsap.from(job.children, {
        autoAlpha: 0, y: 36, duration: dur.l, ease: ease.out, stagger: 0.07,
        scrollTrigger: { trigger: job, start: 'top 80%' },
      });
      ScrollTrigger.create({
        trigger: job, start: 'top 62%', end: 'bottom 62%',
        onToggle: (self) => { job.classList.toggle('is-on', self.isActive || self.progress === 1); if (self.isActive) roll(i); },
        onLeave: () => job.classList.add('is-on'),
        onLeaveBack: () => job.classList.remove('is-on'),
      });
    });

    // education: cards rise, illustrations draw themselves, the score counts in
    qa('[data-rz-card]').forEach((card) => {
      gsap.from(card, { autoAlpha: 0, y: 48, duration: dur.l, ease: ease.out, scrollTrigger: { trigger: card, start: 'top 85%' } });
      const paths = qa<SVGPathElement>('.rz-art path', card);
      gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.to(paths, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.04, scrollTrigger: { trigger: card, start: 'top 80%' } });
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
