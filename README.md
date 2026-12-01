# Vanshika Singh — Writer

Astro site. Content comes from her original portfolio repo
(github.com/singhvanshika134-jpg/writing-portfolio), photos from `Photos/`.

```
npm install
npm run prepare:assets   # regenerates content JSON, name glyph paths, signature, images, OG card
npm run dev
npm run build
```

- `scripts/prepare.mjs` — build-time content + type + image pipeline (needs `_source/` clone and `Photos/`)
- `src/data/work.json` — the 21 pieces (edit `publication`, `year`, `externalUrl`, `featured` here)
- `src/scripts/` — motion: `app.ts` (Lenis + GSAP lifecycle), `home.ts`, `article.ts`, `ink.ts` (WebGL)
