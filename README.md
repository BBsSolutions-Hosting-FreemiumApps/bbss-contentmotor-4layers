# bbss-contentmotor-4layers

BBs Solutions-klantkopie van de agency starter-template: Basis 0 (Figma tokens & content) + 3 varianten (Statisch/SSG, WordPress/CrocoBuilder, Framework) — altijd maximaal 1 variant live. De agency-one-pager uit `bbss-2911-nieuw-test-vibe` (Content Motor-repo, template `app/templates/site.html`) is verwerkt in Basis 0, met het nieuwe sectietype `pricing` voor de pakketkaarten; de Content Motor-backend zelf blijft een aparte service buiten deze repo (zie `CHANGELOG.md`, 30-11-2026).

## Herkomst

![Preview](preview.png)


- Klantkopie van `agency-starter-4layers` (template-main 741d7b7, 30-11-2026, incl. t/m Ronde 22), aangemaakt door Vibe in opdracht van Ben TurnOK, volledig via GitHub API.
- Bron van de content: `BBsSolutions-Hosting-FreemiumApps/bbss-2911-nieuw-test-vibe` (read-only gebruikt): de agency-one-pager (hero, USP's, pakketten, contact) is 1-op-1 als content in `basis-0/content/pages.json` overgenomen; de FastAPI Content Motor (Telegram/Whisper/GPT-backend) is bewust NIET overgenomen — dat blijft een aparte self-hosted service.
- Wijzigingen t.o.v. de template: klantwaarden ingevuld (BBs Solutions, `www.bbss-solutions.example` DNS-neutraal), `STATUS.md`/`CHANGELOG.md` gereset voor de klantkopie, org/repo-URL's in `docs/` doorgezet naar deze repo, de guard-regel voor klantkopies (interne waarde als substring van een publieke waarde is geen lek) en de pricing-integratie.
- De guard-regel voor de klantkopie komt overeen met de eerdere klantkopies (BSsS-proef-final-4, oicoi-4layers, pasmit-tijdlijn-site).

## Aanlooproute
- `AGENTS.md` — vaste workflow- en governanceregels; lees dit eerst (inclusief het goedkeurings- en rollbackpad én de vaste agentrollen en taakvolgorde, sectie 5).
- `STATUS.md` — huidige live-status: machine-leesbare frontmatter, statustabel en het canonieke wissel-overzicht (status vóór DNS).
- `CHANGELOG.md` — log van wijzigingen, sync-status en live-wissels (incl. checkboxsemantiek).
- `MIGRATION.md` — vast migratie-recept voor het overzetten van een bestaande site (WordPress, headless of statisch) naar Basis 0.
- `basis-0/` — bron van waarheid: `tokens/tokens.json` (enige bron; `tokens.css` is gegenereerd), `content/pages.json` + `pages.schema.json`, `content/README.md` (renderer-contract), `figma/`.
- `variant-a-static/`, `variant-b-wordpress/`, `variant-c-app/`, `variant-c-astro/` — de varianten (hooguit één `LIVE`, de rest `STANDBY` op staging/preview).
- `.github/` — CI-gate (`workflows/validate.yml`), `CODEOWNERS` en de PR-template; `scripts/` bevat de validators en de tokens-generator (`generate-tokens-css.mjs`, incl. `--check` voor CI).
- `docs/` — statische documentatie-overzichtspagina voor GitHub Pages (`docs/index.html`, `noindex, nofollow`) met interactieve startchecklist (`docs/checklist.html`: afvinken per fase, export als GitHub-issue of download als Markdown); publiceer uitsluitend deze map (Pages-source: `main` /`docs`) zodat `basis-0/`, `scripts/` en variant-code niet publiek bereikbaar zijn.

## Repo-instellingen (klantkopie)
1. Wijs in `STATUS.md` exact één variant aan als `LIVE` bij de eerste livegang — statuscommit altijd vóór de DNS-mutatie (zie het wissel-overzicht).
2. Schakel branch protection in op `main` in GitHub: required pull-request reviews (CODEOWNERS) + required statuscheck `Validate` — zie `AGENTS.md`, sectie 4.
3. Volg verder de startchecklist in `docs/checklist.html` bij het inrichten van een nieuwe klantkopie vanaf de template.
