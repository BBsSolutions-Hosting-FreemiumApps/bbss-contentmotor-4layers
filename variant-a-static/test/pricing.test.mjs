// Pricing (sectietype "pricing" in Basis 0 → Variant A): rendering, allowlist-whitelist, guard en build.
// Bron van de inhoud: de agency-one-pager uit bbss-2911-nieuw-test-vibe (app/templates/site.html),
// 1-op-1 als content in basis-0/content/pages.json; Variant A rendert zonder client-side JS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderPage, escapeHtml } from '../src/render.mjs';
import { toPublicDto } from '../src/allowlist.mjs';
import { assertNoInternalLeak } from '../src/guard.mjs';
import { build } from '../src/build.mjs';

const realSource = JSON.parse(readFileSync(new URL('../../basis-0/content/pages.json', import.meta.url), 'utf8'));
const pricingSection = () => realSource.pages.find((p) => p.slug === '/').sections.find((s) => s.type === 'pricing');

test('pricing rendert beide pakketkaarten volledig op de homepage', () => {
  const html = renderPage({ source: realSource, slug: '/', noindex: true, debug: false });
  const ps = pricingSection();
  assert.equal(ps.items.length, 2);
  for (const item of ps.items) {
    assert.ok(html.includes(item.title), `pakketnaam "${item.title}" ontbreekt`);
    assert.ok(html.includes(item.price), `prijs "${item.price}" ontbreekt`);
    for (const f of item.features) assert.ok(html.includes(escapeHtml(f)), `kenmerk "${f}" ontbreekt`);
  }
  // prijs-suffix en badge alleen bij items die het vullen
  assert.ok(html.includes(',- eenmalig'), 'priceSuffix ontbreekt');
  assert.ok(html.includes('Meest gekozen'), 'badge "Meest gekozen" ontbreekt');
  assert.ok(html.includes('class="pricing-badge"'), 'badge-opmaak ontbreekt');
  assert.ok(html.includes('class="pricing-card pricing-featured"'), 'featured-kaart is niet gemarkeerd');
  assert.ok(html.includes('class="pricing-card">'), 'niet-featured kaart mag geen featured-class hebben');
  // item-cta: label per kaart (ctaLabel), href uit de globale cta-whitelist (same-origin)
  assert.ok(html.includes('>Kies Basis</a>'), 'ctaLabel "Kies Basis" ontbreekt');
  assert.ok(html.includes('>Kies Premium</a>'), 'ctaLabel "Kies Premium" ontbreekt');
  assert.ok(html.includes('href="/contact"'), 'item-cta wijst niet naar /contact');
  // geen client-side JS op de pagina (het jaar-script uit de oude template is bewust weggelaten)
  assert.ok(!html.includes('<script'), 'client-side JS is niet toegestaan in Variant A');
  // guard: de prijaskaarten bevatten geen interne bron-data
  assert.doesNotThrow(() => assertNoInternalLeak(html, realSource));
});

test('guard: de ingevulde merknaam uit meta als substring van een publieke titel is geen lek (klantkopie-regel)', () => {
  const html = renderPage({ source: realSource, slug: '/', noindex: true, debug: false });
  assert.ok(html.includes('BBs Solutions'), 'merknaam hoort in de publieke titel');
  assert.equal(realSource.meta.brandName, 'BBs Solutions');
  assert.doesNotThrow(() => assertNoInternalLeak(html, realSource));
});

test('DTO geeft pricing-items alléén met whitelist-velden; onbekende item-velden lekken niet', () => {
  const dto = toPublicDto(realSource);
  const ps = dto.pages.find((p) => p.slug === '/').sections.find((s) => s.type === 'pricing');
  assert.equal(ps.items.length, 2);
  const allowed = new Set(['title', 'price', 'priceSuffix', 'badge', 'featured', 'features', 'ctaKey', 'ctaLabel']);
  for (const item of ps.items)
    for (const k of Object.keys(item)) assert.ok(allowed.has(k), `niet-whitelist item-veld "${k}" in de DTO`);
  const poisoned = structuredClone(realSource);
  poisoned.pages[0].sections[2].items[0].secret = 'LEK-PR-123';
  const dto2 = toPublicDto(poisoned);
  assert.ok(!JSON.stringify(dto2).includes('LEK-PR-123'), 'onbekend pricing-item-veld lekt door de DTO');
});

test('onbekende ctaKey in een pricing-item → fail-fast in de renderer (geen stille fallback)', () => {
  const bad = structuredClone(realSource);
  bad.pages[0].sections[2].items[0].ctaKey = 'bestaat-niet';
  assert.throws(() => renderPage({ source: bad, slug: '/', noindex: true, debug: false }), /onbekende ctaKey "bestaat-niet"/);
});

test('build bevat de prijaskaarten in de homepage-output en blijft guard-groen', () => {
  const out = join(tmpdir(), `variant-a-pricing-build-${process.pid}`);
  try {
    build({ outDir: out });
    const home = readFileSync(join(out, 'index.html'), 'utf8');
    assert.ok(home.includes('pricing-card'), 'homepage bevat geen prijaskaarten in de build');
    assert.ok(home.includes('€375') && home.includes('€675'), 'prijzen ontbreken in de build');
    assert.ok(home.includes('<meta name="robots" content="noindex, nofollow">'), 'preview-build moet noindex zijn');
    assert.ok(existsSync(join(out, '_headers')), '_headers (X-Robots-Tag) ontbreekt in de preview-build');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
