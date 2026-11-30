// Ronde 1 design-sync (Basis 0 → Variant A): accent-regel in de hero (accentSuffix) en
// icoon-chips op highlights-items (icon). Bron van de inhoud: de originele one-pager uit
// bbss-2911-nieuw-test-vibe; rendering blijft zonder client-side JS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderPage, escapeHtml } from '../src/render.mjs';
import { toPublicDto } from '../src/allowlist.mjs';
import { assertNoInternalLeak } from '../src/guard.mjs';

const realSource = JSON.parse(readFileSync(new URL('../../basis-0/content/pages.json', import.meta.url), 'utf8'));
const heroSection = () => realSource.pages.find((p) => p.slug === '/').sections.find((s) => s.type === 'hero');
const highlightsSection = () => realSource.pages.find((p) => p.slug === '/').sections.find((s) => s.type === 'highlights');

test('hero rendert de kop met accent-regel in een .accent-span (zoals het origineel)', () => {
  const html = renderPage({ source: realSource, slug: '/', noindex: true, debug: false });
  const hs = heroSection();
  assert.equal(hs.accentSuffix, 'Automatisch.');
  assert.ok(html.includes(`${escapeHtml(hs.heading)}<br><span class="accent">${escapeHtml(hs.accentSuffix)}</span>`),
    'accent-regel (heading + accentSuffix in .accent-span) ontbreekt of wijkt af');
  assert.ok(!html.includes('<script'), 'client-side JS is niet toegestaan in Variant A');
  assert.doesNotThrow(() => assertNoInternalLeak(html, realSource));
});

test('hero zonder accentSuffix rendert de kop als één geheel (geen lege accent-span)', () => {
  const minimal = structuredClone(realSource);
  delete minimal.pages[0].sections[0].accentSuffix;
  const html = renderPage({ source: minimal, slug: '/', noindex: true, debug: false });
  assert.ok(!html.includes('class="accent"'), 'zonder accentSuffix mag er geen accent-span rendert worden');
  assert.ok(html.includes('<h1>Alles voor uw bedrijf.</h1>'), 'kop zonder accentSuffix wijkt af');
});

test('highlights-items renderen met icoon-chip (.highlight-icon) zoals het origineel', () => {
  const html = renderPage({ source: realSource, slug: '/', noindex: true, debug: false });
  const items = highlightsSection().items;
  assert.equal(items.length, 3);
  for (const i of items) {
    assert.ok(html.includes(`<span class="highlight-icon">${escapeHtml(i.icon)}</span>`),
      `icoon-chip voor "${i.title}" ontbreekt`);
    assert.ok(html.includes(escapeHtml(i.title)), `titel "${i.title}" ontbreekt`);
  }
  assert.doesNotThrow(() => assertNoInternalLeak(html, realSource));
});

test('DTO geeft hero-accentSuffix en highlights-icon door; onbekende nieuwe velden lekken niet', () => {
  const dto = toPublicDto(realSource);
  const hero = dto.pages.find((p) => p.slug === '/').sections.find((s) => s.type === 'hero');
  assert.equal(hero.accentSuffix, 'Automatisch.');
  const hl = dto.pages.find((p) => p.slug === '/').sections.find((s) => s.type === 'highlights');
  for (const i of hl.items) {
    const allowed = new Set(['title', 'body', 'icon']);
    for (const k of Object.keys(i)) assert.ok(allowed.has(k), `niet-whitelist highlights-item-veld "${k}" in de DTO`);
  }
  const poisoned = structuredClone(realSource);
  poisoned.pages[0].sections[0].secret = 'LEK-HERO-1';
  poisoned.pages[0].sections[1].items[0].secret = 'LEK-HL-2';
  const dto2 = toPublicDto(poisoned);
  assert.ok(!JSON.stringify(dto2).includes('LEAK') && !JSON.stringify(dto2).includes('LEK-HERO-1') && !JSON.stringify(dto2).includes('LEK-HL-2'),
    'onbekende velden bij hero/highlights lekken door de DTO');
});
