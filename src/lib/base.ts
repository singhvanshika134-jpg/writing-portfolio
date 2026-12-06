/** Prefix a root-relative path with the deploy base ('/' on Vercel, '/writing-portfolio' on GitHub Pages). */
export const withBase = (p: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + p;
