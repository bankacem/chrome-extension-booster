import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectRelatedArticles, type RelatedArticle } from '../src/lib/relatedArticles';

const articles = JSON.parse(readFileSync('public/content/articles-index.json', 'utf8')) as RelatedArticle[];

test('curated guides point to real canonical distinct articles', () => {
  const current = articles.find(a => a.slug === 'kiwi-browser-download-install-guide-2026')!;
  const selected = selectRelatedArticles(current, articles, '');
  assert.deepEqual(selected.map(a => a.slug), ['kiwi-browser-review-2026', 'kiwi-browser-extensions-guide', 'firefox-android-extensions-guide']);
  assert.ok(selected.every(a => a.slug !== current.slug && (!a.canonicalPath || (a.canonicalPath === `/blog/${a.slug}` || a.canonicalPath === `https://extensionto.com/blog/${a.slug}`))));
});

test('unrelated articles and noncanonical entries are not recommended', () => {
  const current = { slug: 'one', title: 'Server Debugging With Chrome Logger' };
  const candidates = [current, { slug: 'two', title: 'Chrome Remote Desktop Setup' }, { slug: 'three', title: 'Server Debugging Tools', canonicalPath: '/blog/elsewhere' }, { slug: 'four', title: 'Server Debugging Techniques' }];
  assert.deepEqual(selectRelatedArticles(current, candidates, '').map(a => a.slug), ['four']);
});

test('static output includes the same related links', () => {
  const current = articles.find(a => a.slug === 'kiwi-browser-download-install-guide-2026')!;
  const html = readFileSync(`dist/blog/${current.slug}/index.html`, 'utf8');
  assert.match(html, /<h2 id="related-reading-heading">Related reading<\/h2>/);
  for (const article of selectRelatedArticles(current, articles, '')) assert.ok(html.includes(`href="/blog/${article.slug}"`));
});


test('every curated guide has three distinct published canonical destinations', () => {
  const slugs = ['safari-extensions-guide-2026', 'kiwi-browser-download-install-guide-2026', 'chrome-remote-desktop-extension-guide-2026', 'what-is-a-browser-extension-2026', 'chrome-manifest-v3-migration-guide-what-users-need-to-know', 'best-chrome-extensions-for-remote-workers-2026', 'chrome-extension-permissions-guide', 'chrome-logger-debugging-guide', 'java-plugins-chrome-compatibility-guide', 'vpn-article10-windscribe-review'];
  for (const slug of slugs) {
    const current = articles.find(a => a.slug === slug)!;
    const result = selectRelatedArticles(current, articles, '');
    assert.equal(new Set(result.map(a => a.slug)).size, 3, slug);
    assert.ok(result.every(a => a.slug !== slug && (!a.canonicalPath || (a.canonicalPath === `/blog/${a.slug}` || a.canonicalPath === `https://extensionto.com/blog/${a.slug}`))), slug);
  }
});
