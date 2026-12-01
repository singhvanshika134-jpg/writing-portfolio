import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import type { Env } from './app';
import { ease, stagger, reduced, q, qa, wait } from './motion';

export function initArticle(env: Env) {
  const { ctx, lenis } = env;
  lenis?.start();
  if (reduced()) return;
  ctx.add(() => {
    // 2px reading line
    gsap.fromTo('.progress', { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '[data-prose]', start: 'top 60%', end: 'bottom bottom', scrub: true },
    });
    // Pull quotes arrive line by line
    qa('[data-pull]').forEach((bq) => {
      const split = SplitText.create(bq, { type: 'lines', mask: 'lines', linesClass: 'pl', aria: 'auto' });
      gsap.from(split.lines, {
        yPercent: 105, duration: 1.1, ease: ease.out, stagger: stagger.line,
        scrollTrigger: { trigger: bq, start: 'top 82%' },
      });
    });
    // The header settles after the morph
    gsap.from('.prose', { autoAlpha: 0, y: 24, duration: 1, ease: ease.out, delay: 0.35 });
  });
}

// 404: the one other place a typewriter is allowed
export async function initLost(env: Env) {
  env.lenis?.start();
  const el = q('[data-type]');
  if (!el || reduced()) return;
  const text = el.dataset.type!;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  await wait(500);
  for (let i = 1; i <= text.length; i++) {
    if (env.signal.aborted) return;
    el.textContent = text.slice(0, i);
    await wait(text[i - 1] === ' ' ? 90 : 45 + Math.random() * 40);
  }
}
