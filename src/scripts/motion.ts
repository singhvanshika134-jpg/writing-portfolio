// Motion tokens — the only easings and durations used on the site.
// Mirrored as CSS custom properties in styles/global.css.
export const ease = {
  out: 'expo.out', // cubic-bezier(.16,1,.3,1)
  inOut: 'expo.inOut', // cubic-bezier(.83,0,.17,1)
  soft: 'power3.out',
  overshoot: 'back.out(1.7)', // micro-UI only, never large type
  none: 'none',
} as const;

export const dur = { s: 0.35, m: 0.7, l: 1.1, xl: 1.6 } as const;
export const stagger = { char: 0.045, word: 0.02, line: 0.09 } as const;

export const root = () => document.documentElement;
export const reduced = () => root().classList.contains('rm');
export const finePointer = () => window.matchMedia('(pointer: fine)').matches;
export const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

export const q = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s as any) as T | null;
export const qa = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s as any)] as T[];
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const store = {
  get(k: string) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } },
  del(k: string) { try { sessionStorage.removeItem(k); } catch { /* private mode */ } },
};
