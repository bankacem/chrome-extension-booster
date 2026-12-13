// Verify that the article's table-of-contents fragments work both before and after React loads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';

const slug = 'a-game-changer-for-efficient-browsing';
const raw = readFileSync(`public/content/articles/a/-/g/${slug}.md`, 'utf8');
const content = raw.replace(/^---[\s\S]*?---\s*/, '');
const toc = content.match(/## Table of Contents\n([\s\S]*?)(?=\n\n)/)?.[1];
const fragments = [...toc.matchAll(/\]\(#([a-z0-9-]+)\)/g)].map(match => match[1]);

for (const [name, html] of [
  ['React', renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeRaw] }, content))],
  ['prerender', readFileSync(`dist/blog/${slug}/index.html`, 'utf8')],
]) {
  test(`${name} has a unique target for every table-of-contents link`, () => {
    assert.ok(fragments.length >= 11);
    for (const fragment of fragments) {
      assert.equal((html.match(new RegExp(`id=["']${fragment}["']`, 'g')) || []).length, 1, fragment);
      assert.match(html, new RegExp(`href=["']#${fragment}["']`));
    }
    assert.doesNotMatch(html, /\{#[a-z0-9-]+\}/);
  });
}
