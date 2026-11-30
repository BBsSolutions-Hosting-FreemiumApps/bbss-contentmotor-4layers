# Changelog — Basis 0

Alle structurele, visuele en tekstuele wijzigingen worden eerst in `basis-0/` doorgevoerd en hier vastgelegd voordat varianten worden bijgewerkt.

## Conventies voor entries en checkboxes
- Elke entry heeft een **datum**, een **auteur** (mens of agent) en een **reden**. Live-wissels registreren bovendien: vóór-/nástatus, artefact (deploy-commit), approver, routecontrole en rollbackdoel.
- **Sync-checkboxsemantiek:** `[ ]` = sync/test voor die variant is nog niet uitgevoerd; `[x]` = uitgevoerd, met vermelding van het type (`bronwijziging`, `documentatie-sync`, `staging-geverifieerd`, `live-deployed`). Wie de wijziging doorvoert, vinkt af — met verwijzing naar de commit of PR waar dat vastligt.
- Een open `[ ]`-vinkje bij een variant **blokkeert** een live-wissel naar die variant totdat de sync is uitgevoerd en afgevinkt (zie het wissel-overzicht in `STATUS.md`, stap 1).

## [2026-11-30] - Ronde 2: Variant C-astro (C2) als STANDBY-implementatie — geen livegang (issue #3)
### auteur
- Vibe (regisseur/bouwer) — in opdracht van Ben TurnOK (projecteigenaar); volledig via GitHub API; directe commit op `main` (bouwfase, één bouwer; Ben = eindkeuring, issue #3 open).
### reden
- Fase 3 uit de vaste werkwijze: Variant C concretiseren als Astro-standby (C2 uit `AGENTS.md` sectie 1) zonder livegang, gespiegeld aan de bewezen pasmit-implementatie. Alle vijf pagina's worden bij build-tijd gerenderd uit `basis-0/content/pages.json` (enige contentbron, ingelezen via `getStaticPaths` — geen teksten gekopieerd naar .astro-bestanden), met dezelfde sectietypes als Variant A incl. de Ronde-1-uitbreidingen (`hero` met optionele `accentSuffix`-accentregel, `highlights` met icoon-chips per item, `pricing` met badge-pill, featured-kaart, `priceSuffix` en per-kaart `ctaLabel` via de globale cta-whitelist met fail-fast op onbekende `ctaKey`, `page-header`, `contact-block`). Styling importeert `basis-0/tokens/tokens.css` als :root-bron en hergebruikt `variant-a-static/src/theme.css` — geen nieuwe kleuren, spacing of radiussen. Geen client-side JS. Basis 0, Variant A en Variant B blijven ongewijzigd; niets wordt gedeployed of live gezet.
### Aangelegd
- `variant-c-astro/`: Astro-project (`package.json`, `astro.config.mjs`, `src/lib/content.mjs` (whitelist-only leeslaag), `src/layouts/Layout.astro`, `src/components/Section.astro`, `src/pages/[...slug].astro`), `.gitignore` (node_modules, dist, .astro, package-lock), `test/build-output.test.mjs` en `README.md`. Geen `public/`-assets: deze klantkopie heeft geen afbeeldingen in `pages.json`.
- `.github/workflows/validate.yml`: extra CI-stap "Variant C-astro — npm install + build + output-tests" — bewuste uitbreiding t.o.v. de pasmit-kopie, omdat `npm install` in de Vibe-sandbox verboden is: de astro build + output-tests worden in CI geverifieerd in plaats van lokaal. Alle overige controles (validate-content, tokens --check, ajv, governance, variant-a, scripts) blijven lokaal vóór de push gedraaid.
- `STATUS.md`: rij + bullet voor Variant C-astro op `STANDBY` (frontmatter a/b/c ongewijzigd; geen live-wissel, dus `last_switch` onaangeroerd; host `https://c-astro.bbss-solutions.example` DNS-neutraal).
- `README.md` + `docs/index.html`: readme-sync — `variant-c-astro/` toegevoegd aan de variantlijst en een eigen docs-kaart.
### Verificatie
- Astro build + output-tests: geverifieerd via de nieuwe CI-stap op `main` (npm verboden in de bouwsandbox); de astro build bouwt alle 5 routes en de output-tests vergelijken met HTML-escaping (`&` → `&amp;`, zoals Astro rendert). Alle overige suites lokaal groen vóór de push (validate-content, tokens --check, ajv-schema, governance, 58/58 variant-a, 22/22 scripts). CI Validate volledig groen afgevangen op de push-commit.
### Sync-status naar varianten
- [ ] Variant A (Statisch / SSG) — ongewijzigd (geen basis-0-wijziging deze ronde; geen sync nodig)
- [ ] Variant B (WordPress) — n.v.t. (standby; geen basis-0-sync deze ronde)
- [x] Variant C (Framework) — nieuw: `variant-c-astro` (C2/Astro) als standby-implementatie; build + output-tests geverifieerd in CI (zie Verificatie)

## [2026-11-30] - Ronde 1: design-sync met de originele one-pager (accent-hero, icoon-USP's, strakkere prijaskaarten)
### auteur
- Vibe (regisseur/bouwer) — in opdracht van Ben TurnOK (projecteigenaar); volledig via GitHub API; issue #2.
### reden
- De Variant A-render week visueel af van het origineel uit `bbss-2911-nieuw-test-vibe` (gecentreerde hero met accent-regel, USP-kaarten met icoon, prijaskaarten met absolute badge en featured-opmaak, knoppen in krachtiger blauw). Opdracht van Ben: de nieuwe versie meer op het origineel laten lijken én strakker/mooier maken dan het origineel.
### Toegevoegd
- **Basis 0 tokens:** nieuwe tokens `action` (#0b6cff, knoppen zoals het origineel), `actionContrast` (#ffffff), `actionHover` (#0958c8), `surfaceFeatured` (#182949, featured-prijaskaart zoals het origineel) en `radius.xl` (16px); `tokens.css` opnieuw gegenereerd.
- **Schema (union-patroon, geen nieuwe verplichte velden):** optioneel `accentSuffix` op hero (laatste kopzin in de accentkleur) en optioneel `icon` op highlights-items (icoon-chip).
- **Content:** hero gesplitst in `heading` "Alles voor uw bedrijf." + `accentSuffix` "Automatisch."; highlights-items met icoon (🤖/🌐/💬) zoals het origineel.
- **Variant A:** `render.mjs` rendert de accent-regel en de icoon-chip; `allowlist.mjs` neemt `accentSuffix` en `icon` op in de publieke whitelist; `theme.css` herbouwd: gecentreerde hero met subtiele radial-glow, icoon-chips (tint via `color-mix` op token-kleur), USP-kaarten met hover-lift, prijaskaarten met absolute badge-pill, featured-surface, checkmarks bij pakketkenmerken (CSS-content, geen client-side JS), knoppen in actieblauw met hover/focus-staat, header met backdrop-blur. Uitsluitend tokens + losse classnamen; geen eigen waarden in theme.css.
- **Validatie/tests:** `validate-content.mjs` valideert `accentSuffix` en highlights-itemvelden (verplicht `title`+`body`, optioneel `icon`, geen onbekende velden); nieuw `variant-a-static/test/design.test.mjs` (accent-render, hero-zonder-accent, icoon-render, DTO-whitelist/leak-tests).
### Bewuste keuzes
- De emoji-iconen uit het origineel zijn wél overgenomen (als optioneel `icon`-veld in de content, gerenderd in een strakke chip); het jaar-script uit het origineel blijft weg (geen client-side JS; het copyright-jaar is geen contentveld geworden).
- De ✅-vinkjes uit de originele kenmerkenlijsten zijn vervangen door een CSS-checkmark (content blijft data, opmaak zit in de variant).
- De featured-kleur #182949 en het knopblauw #0b6cff zijn als tokens in Basis 0 opgenomen (via het tokenpad, geen eigen waarden in de variant).
- Knoppen gebruiken `action`-tokens; accentkleur `primary` (#4da3ff) blijft voor accent-tekst, borders en badge (zoals in het origineel).
### Sync-status naar varianten
- [x] Variant A (Statisch / SSG) — bronwijziging (tokens, schema, content, renderer, thema, allowlist, validator en tests in dezelfde commit; lokaal volledig groen); [x] staging-geverifieerd (preview-deploy van main 563a9e4 via Cloudflare Pages Direct Upload, deployment 58a63b98 op `https://bbss-contentmotor-4layers.pages.dev`; healthcheck pass 30-11-2026: 7/7 routes HTTP 200 en byte-identiek aan de lokale build, `X-Robots-Tag: noindex, nofollow` actief via `_headers`; geen livegang)
- [ ] Variant B (WordPress) — n.v.t. (standby; bij een latere B-ronde mapt de accent-hero naar een CrocoBuilder-hero en de icoon-chips naar infobox-iconen)
- [ ] Variant C (Framework) — n.v.t. (standby; geen basis-0-sync deze ronde)

## [2026-11-30] - Klantkopie aangemaakt: BBs Solutions (herkomst: agency-starter-4layers)
### auteur
- Vibe (regisseur/bouwer) — in opdracht van Ben TurnOK (projecteigenaar); volledig via GitHub API.
### reden
- Nieuwe projectrepo op basis van de agency-starter-template, voor de BBs Solutions-agency-one-pager uit `bbss-2911-nieuw-test-vibe` (zie volgende entry). De template blijft de bron van de werkwijze; deze repo volgt de eigen CHANGELOG vanaf de klantkopie-aanmaak.
### Toegevoegd
- Volledige kopie van `agency-starter-4layers` (template-main 741d7b7, 30-11-2026, incl. t/m Ronde 22) als startpunt.
- Klantwaarden ingevuld: `[Klantnaam]` → BBs Solutions, `[live-domein]` → `www.bbss-solutions.example` (DNS-neutraal tot echte provisioning), org/repo-URL's in `docs/` doorgezet naar deze repo, `README.md` startsectie vervangen door een Herkomst-sectie, `STATUS.md` frontmatter gereset voor de klantkopie (geen live-variant, geen sync-historie).
- Zelfde guard-aanpassing als de eerdere klantkopies (BSsS-proef-final-4, oicoi-4layers, pasmit-tijdlijn-site): een interne waarde die als substring in een publieke whitelist-waarde voorkomt is geen lek — zonder deze regel blokkeert de guard elke render zodra de merknaam in meta én in de publieke titels staat.
- Staging-route direct vastgelegd zoals gedaan bij de eerdere klantkopies in de Fase 4-ronde: `variants.a.preview_url` → `https://bbss-contentmotor-4layers.pages.dev` (Cloudflare Pages, noindex) in `STATUS.md`, governance-allowlist-uitzondering voor de staging-host in `scripts/validate-governance.mjs`, e2e-testnaalden in `scripts/test/validators.test.mjs` synchroon, `variant-a-static/README.md` en `docs/index.html` synchroon.
### Sync-status naar varianten
- [x] Variant A (Statisch / SSG) — bronwijziging (baseline-kopie; geen content-/codewijziging buiten de klantwaarden, de guard-regel en de staging-route)
- [ ] Variant B (WordPress) — n.v.t. (standby; geen basis-0-sync deze ronde)
- [ ] Variant C (Framework) — n.v.t. (standby; geen basis-0-sync deze ronde)

## [2026-11-30] - Agency-one-pager uit bbss-2911-nieuw-test-vibe omgezet naar Basis 0 + Variant A (incl. nieuw sectietype `pricing`)
### auteur
- Vibe (regisseur/bouwer) — in opdracht van Ben TurnOK (projecteigenaar); volledig via GitHub API.
### reden
- De agency-one-pager (hero, USP's, pakketten, contact) uit `bbss-2911-nieuw-test-vibe` (FastAPI Content Motor-repo, template `app/templates/site.html` + `static/style.css`) is volgens `MIGRATION.md` overgezet: content in Basis 0, rendering in Variant A. De Content Motor-backend (Telegram/Whisper/GPT) is bewust NIET overgenomen — dat blijft een aparte self-hosted service buiten het 4-lagenmodel; de site verwijst er alleen inhoudelijk naar (USP "Updates via telefoon", Premium-pakket).
### Toegevoegd
- **Basis 0:** nieuw sectietype `pricing` in `basis-0/content/pages.schema.json` (enum + verplichte item-velden `title`, `price`, `features`, `ctaKey`; optioneel `priceSuffix`, `badge`, `featured`, `ctaLabel` — cta-href altijd uit de globale cta-whitelist, same-origin) en de tabel in `basis-0/content/README.md`; `basis-0/figma/README.md` sectietypes-lijst bijgewerkt.
- **Content:** alle teksten letterlijk uit de oude one-pager in `basis-0/content/pages.json`: hero, drie USP's (highlights) en beide pakketten met kenmerken en prijzen (€375/€675) op de homepage, contacttekst op `/contact`; diensten/over-ons/privacy met BBs Solutions-teksten op de bestaande sectietypes.
- **Tokens:** het donkere palet uit de oude `static/style.css` is naar Basis 0-tokens genormaliseerd in `basis-0/tokens/tokens.json` (bg #0d1524, surface #16213a, text #eef3fa, textMuted #a9b8cb, primary #4da3ff, primaryContrast #0d1524, border #26344f; containerMax 900px) en `tokens.css` is met de repo-generator opnieuw gegenereerd (enige bron).
- **Variant A:** `src/render.mjs` rendert `case 'pricing'` (prijaskaarten met optionele badge, featured-markering, kenmerkenlijst en per-kaart cta via de globale cta-whitelist, ctaKey fail-fast als bij hero; géén client-side JS); `src/theme.css` met prijaskaart-stijl volledig op Basis 0-tokens (alléén losse classnamen); `src/allowlist.mjs` filtert pricing-items op hun eigen whitelist-velden; `scripts/validate-content.mjs` valideert de pricing-items (verplichte velden, geen onbekende velden, niet-lege features-lijst, item-ctaKey bestaat in `cta`).
- **Tests:** `variant-a-static/test/pricing.test.mjs` (5 tests: rendering/kaarten/badge/featured/cta-labels, guard-substringregel, DTO-whitelist, ctaKey fail-fast, build) en `guard.test.mjs` aangepast aan de ingevulde merknaam (placeholder-assert → BBs Solutions-assert).
### Bewuste keuzes
- Het inline jaar-script uit de oude footer is weggelaten (geen client-side JS in Variant A; het jaar kan bij de build worden vastgelegd).
- De emoji-iconen uit de oude USP-kaarten zijn niet overgenomen (geen passend sectieveld; past niet in het token-systeem).
- De dode `t.me/jouwbot`-link is vervangen door niets; contact loopt via het e-mailadres in de contacttekst. `mailto:info@bbssolutions.nl` uit de oude site is bewust niet overgenomen (ongeverifieerd domein); gebruikt is het bekende `bensmit2027@bbss.pro`.
- De kleur `#182949` (featured-kaart in de oude site) is niet als nieuwe tokenwaarde overgenomen: de featured-markering loopt via `--color-primary` op de rand (geen nieuwe eigen waarden).
### Sync-status naar varianten
- [x] Variant A (Statisch / SSG) — bronwijziging (schema, content, tokens, renderer, thema, allowlist, validator en tests in dezelfde commit; lokaal volledig groen: validate-content, tokens `--check`, validate-governance, ajv-schema, volledige testsuite, build-smoke en serve-smoke); [x] staging-geverifieerd (preview-deploy van main 5922369 via Cloudflare Pages Direct Upload, deployment 905f6131 op `https://bbss-contentmotor-4layers.pages.dev`; healthcheck pass 30-11-2026: 7/7 routes HTTP 200 en byte-identiek aan de lokale build, `X-Robots-Tag: noindex, nofollow` actief via `_headers`; geen livegang)
- [ ] Variant B (WordPress) — n.v.t. (standby; bij een latere B-ronde mapt de pricing-sectie naar een CrocoBuilder-prijstabel op staging)
- [ ] Variant C (Framework) — n.v.t. (standby; geen basis-0-sync deze ronde)
