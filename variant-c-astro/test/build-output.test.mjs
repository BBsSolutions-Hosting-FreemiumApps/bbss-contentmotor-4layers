// Verificatie van de Astro-build-output tegen basis-0/content/pages.json.
// Draait na `astro build` (npm run verify = build + test):
// - alle 5 routes bestaan in dist/
// - elke pagina toont titel + meta description uit pages.json
// - de homepage bevat de Ronde-1-designelementen: accent-regel in de hero,
//   icoon-chips op de highlights en de twee pricing-kaarten (badge/featured/suffix)
// - de gebundelde CSS bevat zowel de tokens als het theme
// - geen client-side JS in de output
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(here, '..');
const repoRoot = join(projectRoot, '..');
const dist = join(projectRoot, 'dist');

const source = JSON.parse(readFileSync(join(repoRoot, 'basis-0/content/pages.json'), 'utf8'));
const pages = source.pages;

const routeFile = (slug) => join(dist, slug === '/' ? 'index.html' : `${slug.slice(1)}/index.html`);
const readRoute = (slug) => readFileSync(routeFile(slug), 'utf8');

// Astro escape't tekstuele waarden naar HTML-entities (bijv. "&" → "&amp;");
// verwachte waarden uit pages.json daarom met dezelfde escaping vergelijken.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

test('build-output bestaat (dist/)', () => {
  assert.ok(existsSync(dist), 'dist/ ontbreekt — draai eerst npm run build');
});

test('alle pagina-slugs uit pages.json bestaan als route in dist/', () => {
  assert.equal(pages.length, 5, 'pages.json bevat 5 pagina’s');
  for (const page of pages) assert.ok(existsSync(routeFile(page.slug)), `route ontbreekt: ${page.slug}`);
});

test('elke pagina toont title en meta description uit pages.json', () => {
  for (const page of pages) {
    const html = readRoute(page.slug);
    assert.ok(html.includes(`<title>${esc(page.title)}</title>`), `titel ontbreekt op ${page.slug}`);
    assert.ok(
      html.includes(`<meta name="description" content="${esc(page.description)}">`),
      `meta description ontbreekt op ${page.slug}`
    );
  }
});

test('homepage bevat accent-regel, icoon-chips en de pricing-kaarten uit pages.json', () => {
  const home = pages.find((p) => p.slug === '/');
  const html = readRoute('/');
  const hero = home.sections.find((s) => s.type === 'hero');
  const highlights = home.sections.find((s) => s.type === 'highlights');
  const pricing = home.sections.find((s) => s.type === 'pricing');

  // Hero: kop + optionele accentSuffix in de accentkleur (zelfde markup als Variant A).
  assert.ok(html.includes(`<span class="accent">${esc(hero.accentSuffix)}</span>`), 'accent-regel ontbreekt');
  assert.ok(html.includes(esc(hero.heading)), 'hero-kop ontbreekt');

  // Highlights: één icoon-chip per item mét icon.
  const icons = html.match(/class="highlight-icon"/g) ?? [];
  const iconItems = highlights.items.filter((i) => i.icon);
  assert.equal(icons.length, iconItems.length, `${iconItems.length} highlight-icon-chips verwacht`);
  for (const item of iconItems) assert.ok(html.includes(esc(item.icon)), `icoon ontbreekt: ${item.icon}`);

  // Pricing: kaarten, featured, badge, prijs + suffix, features en per-kaart cta.
  assert.equal(pricing.items.length, 2, 'pages.json bevat 2 pricing-items');
  const cards = html.match(/class="pricing-card( pricing-featured)?"/g) ?? [];
  assert.equal(cards.length, 2, '2 pricing-kaarten verwacht');
  assert.equal(html.match(/class="pricing-card pricing-featured"/g)?.length ?? 0, 1, 'precies 1 featured-kaart verwacht');
  for (const item of pricing.items) {
    assert.ok(html.includes(`<h3>${esc(item.title)}</h3>`), `prijstitel ontbreekt: ${item.title}`);
    assert.ok(html.includes(esc(item.price)), `prijs ontbreekt: ${item.price}`);
    assert.ok(html.includes(`<span class="pricing-suffix">${esc(item.priceSuffix)}</span>`), `priceSuffix ontbreekt bij ${item.title}`);
    assert.ok(html.includes(`>${esc(item.ctaLabel)}</a>`), `ctaLabel ontbreekt bij ${item.title}`);
    for (const f of item.features) assert.ok(html.includes(esc(f)), `feature ontbreekt: ${f}`);
  }
  assert.ok(html.includes(`<p class="pricing-badge">${esc('Meest gekozen')}</p>`), 'badge "Meest gekozen" ontbreekt');
});

test('de gebundelde CSS bevat de tokens én het theme', () => {
  const astroDir = join(dist, '_astro');
  assert.ok(existsSync(astroDir), 'dist/_astro ontbreekt — CSS niet gebundeld?');
  const cssFiles = readdirSync(astroDir).filter((f) => f.endsWith('.css'));
  assert.ok(cssFiles.length > 0, 'geen gebundelde CSS gevonden');
  const css = cssFiles.map((f) => readFileSync(join(astroDir, f), 'utf8')).join('\n');
  assert.ok(css.includes('--color-bg'), 'tokens.css-variabelen ontbreken in de bundel');
  assert.ok(css.includes('.pricing-card'), 'theme.css-regels ontbreken in de bundel');
  for (const page of pages) {
    const html = readRoute(page.slug);
    assert.ok(/<link rel="stylesheet" href="[^"]*\.css">/.test(html), `stylesheet-link ontbreekt op ${page.slug}`);
  }
});

test('geen client-side JS in de output', () => {
  for (const page of pages) assert.ok(!/<script[\s>]/i.test(readRoute(page.slug)), `script-tag gevonden op ${page.slug}`);
});

test('interne top-level keys (meta/visibility) lekken niet in de output', () => {
  for (const page of pages) {
    const html = readRoute(page.slug);
    assert.ok(!html.includes('visibility'), `"visibility" lekt op ${page.slug}`);
    assert.ok(!html.includes('$schema'), `"$schema" lekt op ${page.slug}`);
  }
});
