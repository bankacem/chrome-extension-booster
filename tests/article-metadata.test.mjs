// Run after npm run build: verify the published index wins over stale Markdown metadata.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
for (const lang of ["en", "fr", "es", "pt", "ar"]) {
  test(`${lang} prerender uses index metadata`, () => {
    const prefix = lang === "en" ? "" : `${lang}/`;
    const index = JSON.parse(read(lang === "en" ? "public/content/articles-index.json" : `public/content/i18n/${lang}/articles-index.json`));
    for (const article of index) {
      const slug = String(article.slug || article.id).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const html = read(`dist/${prefix}blog/${slug}/index.html`);
      if (article.meta_description) {
        const description = escapeHtml(article.meta_description.replace(/\s+/g, " ").trim());
        assert.ok(html.includes(`name="description" content="${description}"`), `${prefix}${slug}: description`);
      }
      if (article.seo_title) {
        const title = escapeHtml(article.seo_title.replace(/\s+/g, " ").trim());
        assert.ok(html.includes(`<title data-rh="true">${title} | ExtensionTo</title>`), `${prefix}${slug}: title`);
      }
    }
  });
}
