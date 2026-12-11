# Vanshika Singh — Copywriter & Writer

Astro site, live at https://singhvanshika134-jpg.github.io/writing-portfolio/.
Pushing to `main` deploys it through GitHub Pages (`.github/workflows/pages.yml`).

```
npm install
npm run dev
npm run build
```

## Editing content

- `src/data/work.json` — all 24 pieces. Edit by hand.
  - Selected work on the homepage: set `featured: true` and `featuredOrder` (0 shows first).
  - Archive order: `order` (lowest first). `category` is `Fiction`, `Non-fiction` or `Copywriting`.
- `src/lib/site.ts` — About copy (`BIO`) and site description.
- `src/data/resume.ts` — resume summary, experience, skills, leadership, interests.

## Resume PDF

`public/Vanshika-Singh-Resume.pdf` is printed from `/resume/pdf/` with headless Chrome:

```
npm run build && npm run pdf && npm run build
```

## Don't run `prepare:assets` casually

`npm run prepare:assets` (`scripts/prepare.mjs`) regenerates `src/data/work.json` from a
`_source/` clone that isn't in this repo. It overwrites the file, which removes the
copywriting pieces and resets Selected work. It also rebuilds the name glyphs, signature,
images and OG card. Only run it if you mean to, and restore `work.json` from git afterwards.

- `src/scripts/` — motion: `app.ts` (Lenis + GSAP lifecycle), `home.ts`, `article.ts`, `ink.ts` (WebGL)
