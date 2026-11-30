# Variant C-astro (C2) — Astro, static output — STANDBY

**Status:** `STANDBY` — geen livegang, geen preview-deploy (zie `STATUS.md` en `CHANGELOG.md`).

Astro-implementatie van Variant C (C2 uit `AGENTS.md` sectie 1) als standby naast `variant-c-app/`. De site wordt volledig statisch gebouwd bij `astro build`; er is **geen client-side JS**.

## Content: `pages.json` is de enige bron
- Alle vijf pagina's (`/`, `/diensten`, `/over-ons`, `/contact`, `/privacy`) worden bij build-tijd gegenereerd uit `basis-0/content/pages.json` via `src/pages/[...slug].astro` (`getStaticPaths`) — er staat geen content in `.astro`-bestanden.
- Alleen de publieke whitelist (`navigation`, `cta`, `pages`) wordt gelezen (`src/lib/content.mjs`); interne keys zoals `meta` (`visibility: internal`) kunnen nooit meekomen.
- Sectietypes (zelfde set als Variant A, zie `basis-0/content/README.md`): `hero` (met optionele `accentSuffix`-accentregels), `highlights` (met optionele icoon-chips per item), `pricing` (badge-pill, featured-kaart, `priceSuffix`, per-kaart `ctaLabel` via de globale cta-whitelist met fail-fast op onbekende `ctaKey`), `page-header` en `contact-block`.

## Styling: geen eigen designwaarden
- `src/layouts/Layout.astro` importeert `basis-0/tokens/tokens.css` (`:root`-bron, gegenereerd uit `tokens.json`) en daarna `variant-a-static/src/theme.css` (het Variant A-thema). Er zijn geen nieuwe kleuren, spacing of radiussen; alle waarden komen uit de tokens. Astro bundelt beide bestanden naar `dist/_astro/*.css`.

## Lokaal draaien
- `npm install` — installeert Astro (enige dependency).
- `npm run build` — `astro build` naar `dist/` (alle 5 routes).
- `npm run verify` — build + test: `test/build-output.test.mjs` controleert o.a. dat alle 5 routes bestaan, dat elke pagina de titel en meta-description uit `pages.json` toont, dat de homepage de accent-regel, de 3 icoon-chips en de 2 pricing-kaarten bevat, dat de gebundelde CSS zowel tokens als theme bevat, en dat er geen client-side JS in de output zit.
- `node_modules/`, `dist/`, `.astro/` en `package-lock.json` worden niet gecommit (`.gitignore`).

## Regels
- Deze variant is `STANDBY`: bij een eventuele live-wissel gelden de canonieke regels uit `AGENTS.md` (status vóór DNS, goedkeuring, rollback) — zie `STATUS.md`.
- Wijzigingen aan content of tokens gaan eerst via `basis-0/` (`pages.json` / `tokens.json` + `CHANGELOG.md`), nooit direct in deze map.
