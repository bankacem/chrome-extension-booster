import fs from "fs-extra";
import path from "path";
import yaml from "js-yaml";
import { marked } from "marked";
import { getEditorialProfile, getEditorialProfileBySlug } from "../src/lib/editorialProfiles";

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, "dist");
const TEMPLATE_PATH = path.join(DIST_DIR, "index.html");
const SITE_URL = "https://extensionto.com";
const SITE_NAME = "ExtensionTo";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

type FAQItem = { question: string; answer: string };

type SiteLang = "en" | "fr" | "es" | "pt" | "ar";

const LOCALE_BY_LANG: Record<SiteLang, string> = {
  en: "en_US",
  fr: "fr_FR",
  es: "es_ES",
  pt: "pt_BR",
  ar: "ar_SA",
};

type ArticleIndexEntry = {
  id?: string;
  slug: string;
  title: string;
  meta_description?: string;
  description?: string;
  excerpt?: string;
  featured_image?: string;
  category?: string;
  author?: string;
  published_at?: string;
  updated_at?: string;
};

type ExtensionEntry = {
  name: string;
  description: string;
  longDescription: string;
  storeUrl: string;
  slug: string;
  category: string;
  features: string[];
};

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeSlug(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function absoluteImage(src?: string): string {
  if (!src) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`;
}

function getPartitionedPath(baseDir: string, slug: string): string {
  const normalized = normalizeSlug(slug);
  return path.join(baseDir, normalized[0] || "_", normalized[1] || "_", normalized[2] || "_", `${normalized}.md`);
}

function parseMarkdown(raw: string): { frontmatter: Record<string, unknown>; content: string } {
  const match = raw.match(/^---([\s\S]*?)---([\s\S]*)$/);
  if (!match) return { frontmatter: {}, content: raw };
  try {
    return { frontmatter: (yaml.load(match[1]) as Record<string, unknown>) || {}, content: match[2].trim() };
  } catch {
    return { frontmatter: {}, content: raw };
  }
}

function frontmatterString(frontmatter: Record<string, unknown>, key: string): string {
  const value = frontmatter[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function loadTemplate(): string {
  if (!fs.existsSync(TEMPLATE_PATH)) throw new Error(`Missing ${TEMPLATE_PATH}; run vite build first.`);
  return fs.readFileSync(TEMPLATE_PATH, "utf8");
}

function replaceHead(template: string, head: string): string {
  return template
    .replace(/<title[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+[^>]*name=["'](?:description|robots|keywords|author)["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+[^>]*property=["'](?:og:[^"']+|article:[^"']+)["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+[^>]*name=["']twitter:[^"']+["'][^>]*>\s*/gi, "")
    .replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>\s*/gi, "")
    .replace(/<link\s+[^>]*rel=["']alternate["'][^>]*>\s*/gi, "")
    .replace(/<script\s+[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "")
    // Insert the SEO block as early as possible (right after viewport) so the
    // first bytes of the response carry title/canonical/JSON-LD before any
    // third-party script or font CSS. The templates always contain viewport.
    .replace(/<meta\s+name=["']viewport["'][^>]*>/i, (match) => `${match}\n${head}`);
}

function replaceHtmlLang(html: string, lang: string): string {
  // Vite bakes <html lang="en"> into the template at build time. The React
  // SEO component would fix this at runtime via <html lang>, but crawlers
  // see the prerendered HTML before JS runs. We must replace it statically
  // for every FR/ES page, otherwise the page's declared language (in JSON-LD
  // inLanguage and in hreflang alternates) contradicts the <html lang="en">
  // attribute — a mixed signal Google flags.
  return html.replace(/<html\s+lang=["'][^"']*["']/i, `<html lang="${lang}"`);
}

function replaceRoot(template: string, body: string): string {
  // Robust against a root that already carries content (owner brief
  // 2026-10-08 item 4): locate the root's closing tag explicitly instead of
  // trusting an exact empty-root string. All bodies prerendered into the
  // root (home, blog, extension, legal, article) contain no nested divs —
  // a nested <div> trips the guard and fails the build loudly.
  const open = template.indexOf('<div id="root">');
  if (open === -1) {
    throw new Error('replaceRoot: <div id="root"> not found in template — refusing to write a page without a root');
  }
  const close = template.indexOf('</div>', open);
  if (close === -1) {
    throw new Error('replaceRoot: no </div> after <div id="root"> — unexpected template shape');
  }
  const inner = template.slice(open + 15, close);
  if (inner.includes('<div')) {
    throw new Error('replaceRoot: nested <div> inside root content — cannot locate the root end deterministically');
  }
  return template.slice(0, open) + `<div id="root">${body}</div>` + template.slice(close + 6);
}

function buildHead(options: {
  title: string;
  description: string;
  canonicalPath: string;
  type?: "website" | "article";
  image?: string;
  noindex?: boolean;
  schema?: Record<string, unknown>;
    lang?: SiteLang;
    alternateLanguages?: { lang: SiteLang; url: string }[];
}): string {
  const lang = options.lang || "en";
  const canonical = `${SITE_URL}${options.canonicalPath}`;
  const title = `${options.title} | ${SITE_NAME}`;
  const robots = `<meta data-rh="true" name="robots" content="${options.noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}" />`;
  const alternates = (options.alternateLanguages || [])
    .map(({ lang: l, url }) => `<link data-rh="true" rel="alternate" hrefLang="${l}" href="${escapeHtml(url)}" />`)
    .join("\n    ");
  const xDefault = options.alternateLanguages?.some(({ lang: l }) => l === "en")
    ? `<link data-rh="true" rel="alternate" hrefLang="x-default" href="${escapeHtml(options.alternateLanguages.find(({ lang: l }) => l === "en")?.url || canonical)}" />`
    : "";
  // og:locale tells Facebook/LinkedIn/Slack/WhatsApp which language the page
  // is in when generating a social preview. og:locale:alternate advertises
  // the other language versions that exist for this URL. Both are produced
  // by the React SEO.tsx component at runtime, but crawlers that don't run
  // JS would otherwise miss them entirely on the prerendered HTML.
  const ogLocale = LOCALE_BY_LANG[lang] || "en_US";
  const ogAlternateLocales = (options.alternateLanguages || [])
    .filter(({ lang: l }) => l !== lang)
    .map(({ lang: l }) => LOCALE_BY_LANG[l])
    .filter(Boolean);
  const ogLocaleTags = `<meta data-rh="true" property="og:locale" content="${ogLocale}" />${
    ogAlternateLocales.length
      ? "\n    " + ogAlternateLocales.map((l) => `<meta data-rh="true" property="og:locale:alternate" content="${l}" />`).join("\n    ")
      : ""
  }`;
  const schema = options.schema ? `<script data-rh="true" type="application/ld+json">${JSON.stringify(options.schema)}</script>` : "";
  return `
    <title data-rh="true">${escapeHtml(title)}</title>
    <meta data-rh="true" name="description" content="${escapeHtml(options.description)}" />
    ${robots}
    <link data-rh="true" rel="canonical" href="${escapeHtml(canonical)}" />
    ${alternates}
    ${xDefault}
    <meta data-rh="true" property="og:title" content="${escapeHtml(title)}" />
    <meta data-rh="true" property="og:description" content="${escapeHtml(options.description)}" />
    <meta data-rh="true" property="og:url" content="${escapeHtml(canonical)}" />
    <meta data-rh="true" property="og:type" content="${options.type || "website"}" />
    <meta data-rh="true" property="og:image" content="${escapeHtml(options.image || DEFAULT_OG_IMAGE)}" />
    <meta data-rh="true" property="og:site_name" content="${SITE_NAME}" />
    ${ogLocaleTags}
    <meta data-rh="true" name="twitter:card" content="summary_large_image" />
    <meta data-rh="true" name="twitter:title" content="${escapeHtml(title)}" />
    <meta data-rh="true" name="twitter:description" content="${escapeHtml(options.description)}" />
    <meta data-rh="true" name="twitter:image" content="${escapeHtml(options.image || DEFAULT_OG_IMAGE)}" />
    ${schema}`;
}

function buildHomeBody(articles: ArticleIndexEntry[]): string {
  const featuredSlugs = [
    "chrome-extensions-complete-guide",
    "best-chrome-privacy-extensions-2026-complete-guide",
    "the-elite-stack-essential-chrome-extensions-for-work-pro-environments",
  ];
  const featured = featuredSlugs
    .map((slug) => articles.find((article) => normalizeSlug(article.slug) === slug))
    .filter((article): article is ArticleIndexEntry => Boolean(article));
  const links = featured.map((article) => `<li><a href="/blog/${escapeHtml(normalizeSlug(article.slug))}">${escapeHtml(article.title)}</a><p>${escapeHtml(article.excerpt || article.meta_description || article.description || "Practical Chrome extension guide.")}</p></li>`).join("\n");
  return `<main><section><h1>Powerful Chrome Extensions for Productivity</h1><p>Discover Chrome extensions that help you work faster, browse more safely, and improve your everyday workflow.</p><p><a href="/extension/quick-screenshot-lite">Explore featured extensions</a> or <a href="/blog">read Chrome extension guides and reviews</a>.</p></section><section><h2>Start with our guides</h2><ul>${links}</ul><p><a href="/editorial-policy">Learn how our guides are researched and compiled</a>.</p></section></main>`;
}

function buildBlogBody(articles: ArticleIndexEntry[]): string {
  // Keep the first response intentionally small. The full catalogue remains
  // available through the client-side index and sitemap.xml, while the first
  // page exposes the most recent articles and a crawlable pagination link.
  const visibleArticles = articles.slice(0, 12);
  const links = visibleArticles.map((article) => {
    const slug = normalizeSlug(article.slug);
    const description = article.excerpt || article.meta_description || article.description || "Chrome extension guide and practical tips.";
    return `<li><a href="/blog/${escapeHtml(slug)}">${escapeHtml(article.title)}</a><p>${escapeHtml(description)}</p></li>`;
  }).join("\n");
  const totalLabel = articles.length === 1 ? "article" : "articles";
  return `<main><article><h1>Chrome Extension Guides and Reviews</h1><p>Practical guides, comparisons, and reviews to help you choose and use Chrome extensions.</p><ul>${links}</ul><p>Showing the latest ${visibleArticles.length} of ${articles.length} ${totalLabel}.</p><p><a href="/blog?page=2" rel="next">Browse older guides</a> · <a href="/sitemap.xml">View the complete sitemap</a></p></article></main>`;
}

function buildExtensionBody(extension: ExtensionEntry): string {
  const features = extension.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("\n");
  return `<main><article><h1>${escapeHtml(extension.name)} Chrome Extension</h1><p>${escapeHtml(extension.longDescription)}</p><p><strong>Category:</strong> ${escapeHtml(extension.category)}</p><h2>Key features</h2><ul>${features}</ul><p><a href="${escapeHtml(extension.storeUrl)}" rel="nofollow">View ${escapeHtml(extension.name)} in the Chrome Web Store</a></p><p><a href="/">Back to ExtensionTo</a> · <a href="/blog">Read related guides</a></p></article></main>`;
}

function buildLegalBody(title: string, summary: string, sections: string[]): string {
  const content = sections.map((section) => `<p>${escapeHtml(section)}</p>`).join("\n");
  return `<main><article><h1>${escapeHtml(title)}</h1><p>${escapeHtml(summary)}</p>${content}<p><a href="/">Back to ExtensionTo</a></p></article></main>`;
}

// Shared legal content — the SAME source the React pages render
// (src/lib/legalContent.ts), so static HTML and hydrated pages match.
import {
  PRIVACY_SECTIONS, TERMS_SECTIONS, ABOUT_SECTIONS,
  LAST_UPDATED, CONTACT_EMAIL,
} from "../src/lib/legalContent";

function sectionsToHtml(sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[]): string {
  return sections.map((s) => {
    const ps = (s.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n");
    const ul = s.bullets ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("\n")}</ul>` : "";
    return `<h2>${escapeHtml(s.heading)}</h2>\n${ps}\n${ul}`;
  }).join("\n");
}

function buildSectionedBody(title: string, sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[], lastUpdated?: string): string {
  const updated = lastUpdated ? `<p>Last updated: ${escapeHtml(lastUpdated)}</p>` : "";
  return `<main><article><h1>${escapeHtml(title)}</h1>${updated}${sectionsToHtml(sections)}<p>Contact: <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a></p><p><a href="/">Back to ExtensionTo</a> · <a href="/blog">Read the latest guides</a></p></article></main>`;
}

function buildEditorialPolicyBody(): string {
  return `<main><article><h1>Editorial Policy and Standards</h1><p>Our guides are research-based comparisons compiled from public information and product documentation. Unless a page says otherwise, ExtensionTo has not run independent lab tests.</p><p>ExtensionTo publishes practical, transparent guides that explain the benefits, trade-offs, limitations, and privacy considerations of Chrome extensions.</p><h2>How we write our guides</h2><ul><li>We compare extensions against the stated use case using public information and product documentation, including setup steps, features, pricing, and limitations.</li><li>We consider requested permissions and published privacy information when privacy is relevant.</li><li>We distinguish documented facts, product-documentation statements, and editorial opinion.</li><li>We review important pages when products, browser policies, or material claims change.</li></ul><h2>Who writes and reviews</h2><p>Articles are credited to James Mitchell or the ExtensionTo Editorial Team. Author labels describe editorial responsibility; readers should use the methodology and documentation to evaluate individual claims.</p><h2>Corrections</h2><p>Readers can contact ExtensionTo about inaccurate claims, outdated details, or broken links so that material corrections can be reviewed and reflected in the article when appropriate.</p><p><a href="/blog">Read the latest guides</a> · <a href="/">Back to ExtensionTo</a></p></article></main>`;
}

function buildAuthorBody(): string {
  const profile = getEditorialProfileBySlug("james-mitchell");
  if (!profile) return `<main><article><h1>Author</h1><p>Author not found.</p></article></main>`;
  const bioParagraphs = profile.bio.split("\n\n").map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  return `<main><article><h1>${escapeHtml(profile.name)}</h1><p><img src="${escapeHtml(profile.image)}" alt="${escapeHtml(profile.name)}" width="160" height="160" /></p><p><strong>${escapeHtml(profile.role)}</strong></p>${bioParagraphs}<p><a href="/editorial-policy">Editorial Policy</a> · <a href="/blog">Read the latest guides</a> · <a href="/">Back to ExtensionTo</a></p></article></main>`;
}

function parseExtensions(): ExtensionEntry[] {
  const sourcePath = path.join(ROOT, "src", "lib", "extensionsData.ts");
  const source = fs.readFileSync(sourcePath, "utf8");
  const blocks = source.match(/\{\n\s+id:[\s\S]*?\n\s+\},?/g) || [];
  return blocks.map((block) => {
    const read = (field: string) => block.match(new RegExp(`${field}:\\s*"([^"]*)"`))?.[1] || "";
    const featuresBlock = block.match(/features:\s*\[([\s\S]*?)\]/)?.[1] || "";
    const features = [...featuresBlock.matchAll(/"([^"]*)"/g)].map((match) => match[1]);
    return {
      name: read("name"),
      description: read("description"),
      longDescription: read("longDescription"),
      storeUrl: read("storeUrl"),
      slug: read("slug"),
      category: read("category"),
      features,
    };
  }).filter((entry) => entry.slug && entry.name);
}

async function writeRoute(route: string, template: string, title: string, description: string, body: string, type: "website" | "article", schema?: Record<string, unknown>, alternateLanguages?: { lang: SiteLang; url: string }[], lang: SiteLang = "en", schemas?: Record<string, unknown>[]) {
  let html = replaceRoot(replaceHead(template, buildHead({ title, description, canonicalPath: route, type, schema, alternateLanguages, lang })), body);
  // Replace <html lang="en"> for non-English routes. Vite's index.html
  // template hardcodes lang="en"; without this replacement, every FR/ES
  // page would ship with the wrong document language attribute.
  if (lang !== "en") {
    html = replaceHtmlLang(html, lang);
  }
  // Append additional JSON-LD schemas (e.g. BreadcrumbList, FAQPage) as
  // separate <script> blocks after the main schema. The single-schema
  // path above remains for backwards compatibility with existing callers.
  if (schemas && schemas.length) {
    const extraScripts = schemas.map((s) => `\n    <script data-rh="true" type="application/ld+json">${JSON.stringify(s)}</script>`).join("");
    html = html.replace("</head>", `${extraScripts}\n  </head>`);
  }
  const outputDir = path.join(DIST_DIR, route.replace(/^\//, ""));
  await fs.ensureDir(outputDir);
  await fs.writeFile(path.join(outputDir, "index.html"), html, "utf8");
}

const LOCALE_COPY: Record<Exclude<SiteLang, "en">, { homeTitle: string; blogTitle: string; blogDescription: string }> = {
  fr: { homeTitle: "Extensions Chrome puissantes pour la productivité", blogTitle: "Guides et avis sur les extensions Chrome", blogDescription: "Guides pratiques, comparatifs et avis sur les extensions Chrome." },
  es: { homeTitle: "Extensiones de Chrome potentes para la productividad", blogTitle: "Guías y reseñas de extensiones de Chrome", blogDescription: "Guías prácticas, comparativas y reseñas de extensiones de Chrome." },
  pt: { homeTitle: "Extensões poderosas do Chrome para produtividade", blogTitle: "Guias e avaliações de extensões do Chrome", blogDescription: "Guias práticos, comparações e avaliações de extensões do Chrome." },
  ar: { homeTitle: "إضافات كروم قوية لتعزيز الإنتاجية", blogTitle: "أدلة ومراجعات إضافات كروم", blogDescription: "أدلة عملية ومقارنات ومراجعات تساعدك على اختيار إضافات كروم." },
};

const LOCALIZED_DISCLOSURE: Record<Exclude<SiteLang, "en">, string> = {
  // Same honest wording approved for the EN prerender and the AR pages
  // (owner brief 2026-10-08 item 4) — previously the FR/ES/PT/AR article
  // bodies carried the ENGLISH line verbatim.
  fr: "Compilé à partir d'informations publiques et de la documentation produit — voir nos <a href=\"/editorial-policy\">normes éditoriales</a>.",
  es: "Compilado a partir de información pública y de la documentación del producto — véase nuestros <a href=\"/editorial-policy\">estándares editoriales</a>.",
  pt: "Compilado a partir de informações públicas e da documentação do produto — veja nossos <a href=\"/editorial-policy\">padrões editoriais</a>.",
  ar: "مُعَدّ من معلومات عامة ووثائق المنتج — انظر <a href=\"/editorial-policy\">معاييرنا التحريرية</a>.",
};

async function prerenderLocalizedContent(template: string, lang: string) {
  const copy = LOCALE_COPY[lang];
  if (!copy) return;
  const contentRoot = path.join(DIST_DIR, "content", "i18n", lang);
  const indexPath = path.join(contentRoot, "articles-index.json");
  if (!fs.existsSync(indexPath)) return;
  const articles = JSON.parse(fs.readFileSync(indexPath, "utf8")) as ArticleIndexEntry[];
  const localePrefix = `/${lang}`;
  const homeBody = `<main><section><h1>${escapeHtml(copy.homeTitle)}</h1><p>${escapeHtml(copy.blogDescription)}</p><p><a href="${localePrefix}/blog">${escapeHtml(copy.blogTitle)}</a></p></section></main>`;
  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}${localePrefix}`, inLanguage: lang },
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/og-image.png`,
        description:
          "ExtensionTo is a Chrome extensions review and recommendation hub with practical guides for productivity, security, and faster browsing.",
      },
    ],
  };
  const homeAlternates: { lang: SiteLang; url: string }[] = [
    { lang: "en", url: `${SITE_URL}/` },
    { lang: "fr", url: `${SITE_URL}/fr` },
    { lang: "es", url: `${SITE_URL}/es` },
    { lang: "pt", url: `${SITE_URL}/pt` },
    { lang: "ar", url: `${SITE_URL}/ar` },
  ];
  // Localized home pages pass `lang` so buildHead emits the correct
  // og:locale + og:locale:alternate and replace the template language.
  let homeHtml = replaceRoot(replaceHead(template, buildHead({ title: copy.homeTitle, description: copy.blogDescription, canonicalPath: localePrefix, schema: homeSchema, alternateLanguages: homeAlternates, lang: lang as Exclude<SiteLang, "en"> })), homeBody);
  homeHtml = replaceHtmlLang(homeHtml, lang);
  await fs.ensureDir(path.join(DIST_DIR, lang));
  await fs.writeFile(path.join(DIST_DIR, lang, "index.html"), homeHtml, "utf8");

  const blogLinks = articles.map((article) => `<li><a href="${localePrefix}/blog/${escapeHtml(normalizeSlug(article.slug))}">${escapeHtml(article.title)}</a><p>${escapeHtml(article.excerpt || article.meta_description || article.description || copy.blogDescription)}</p></li>`).join("\n");
  const blogBody = `<main><article><h1>${escapeHtml(copy.blogTitle)}</h1><p>${escapeHtml(copy.blogDescription)}</p><ul>${blogLinks}</ul></article></main>`;
  const blogAlternates: { lang: SiteLang; url: string }[] = [
    { lang: "en", url: `${SITE_URL}/blog` },
    { lang: "fr", url: `${SITE_URL}/fr/blog` },
    { lang: "es", url: `${SITE_URL}/es/blog` },
    { lang: "pt", url: `${SITE_URL}/pt/blog` },
    { lang: "ar", url: `${SITE_URL}/ar/blog` },
  ];
  await writeRoute(`${localePrefix}/blog`, template, copy.blogTitle, copy.blogDescription, blogBody, "website", undefined, blogAlternates, lang as Exclude<SiteLang, "en">);

  let written = 0;
  for (const article of articles) {
    const slug = normalizeSlug(article.slug);
    const markdownPath = getPartitionedPath(path.join(contentRoot, "articles"), slug);
    if (!fs.existsSync(markdownPath)) continue;
    const parsed = parseMarkdown(fs.readFileSync(markdownPath, "utf8"));
    const title = String(article.title || frontmatterString(parsed.frontmatter, "title") || slug).replace(/\s+/g, " ").trim();
    const description = String(article.meta_description || article.excerpt || article.description || frontmatterString(parsed.frontmatter, "meta_description")).replace(/\s+/g, " ").trim();
    const image = absoluteImage(article.featured_image || frontmatterString(parsed.frontmatter, "featured_image") || undefined);
    const bodyHtml = marked.parse(parsed.content, { async: false }) as string;
    // Pull editorial profile (mirrors what prerender-articles.ts does for EN) so the
    // translated page also carries a real, named author with a link to the editorial
    // policy page — instead of just "Editorial team". This closes the EEAT gap between
    // EN and FR/ES article pages.
    const editorialProfile = getEditorialProfile(String(article.author || frontmatterString(parsed.frontmatter, "author") || ""));
    const dateLabel = article.published_at ? String(article.published_at).slice(0, 10) : "";
    const updatedLabel = article.updated_at && article.updated_at !== article.published_at ? String(article.updated_at).slice(0, 10) : "";
    const body = `<article><header><h1>${escapeHtml(title)}</h1>${String(parsed.content || "").includes("/extension/") ? `<p>ExtensionTo publishes some of the extensions mentioned in this article.</p>` : ""}<p>Written by <a href="${escapeHtml(editorialProfile.url)}">${escapeHtml(editorialProfile.name)}</a> · ${escapeHtml(editorialProfile.role)}${dateLabel ? ` · Published ${escapeHtml(dateLabel)}` : ""}${updatedLabel ? ` · Updated ${escapeHtml(updatedLabel)}` : ""}</p><p>${LOCALIZED_DISCLOSURE[lang as Exclude<SiteLang, "en">] || "Compiled from public information and product documentation — see our <a href=\"/editorial-policy\">editorial standards</a>."}</p></header>${bodyHtml}</article>`;
    // Build the Article schema with publisher (matching the EN prerender),
    // plus a BreadcrumbList schema and (if frontmatter.faq exists) a FAQPage schema.
    // The EN prerender (prerender-articles.ts) emits all three; the previous FR/ES
    // code emitted only a stripped-down Article schema, which meant translated pages
    // were invisible to rich-result eligibility (FAQ + Breadcrumb).

    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      image,
      articleSection: article.category || frontmatterString(parsed.frontmatter, "category") || undefined,
      inLanguage: lang,
      author: { "@type": editorialProfile.type, name: editorialProfile.name, url: `${SITE_URL}${editorialProfile.url}` },
      datePublished: article.published_at,
      dateModified: article.updated_at || article.published_at,
      publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/og-image.png` } },
      mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${localePrefix}/blog/${slug}` },
    };
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}${localePrefix}/blog` },
        { "@type": "ListItem", position: 3, name: title, item: `${SITE_URL}${localePrefix}/blog/${slug}` },
      ],
    };
    const rawFaq = parsed.frontmatter.faq;
    const faqItems: FAQItem[] = Array.isArray(rawFaq)
      ? (rawFaq as FAQItem[]).filter((item) => item && typeof item.question === "string" && typeof item.answer === "string")
      : [];
    const faqSchema = faqItems.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqItems.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }
      : null;
    const extraSchemas = [breadcrumbSchema, faqSchema].filter((s): s is Record<string, unknown> => s !== null);
    await writeRoute(`${localePrefix}/blog/${slug}`, template, title, description, body, "article", articleSchema, [
      { lang: "en", url: `${SITE_URL}/blog/${slug}` },
      { lang: lang as Exclude<SiteLang, "en">, url: `${SITE_URL}${localePrefix}/blog/${slug}` },
    ], lang as Exclude<SiteLang, "en">, extraSchemas);
    written++;
  }
  console.log(`✅ Prerendered ${written} ${lang} article pages.`);
}

async function main() {
  const template = loadTemplate();
  const articlesPath = path.join(DIST_DIR, "content", "articles-index.json");
  const articles = JSON.parse(fs.readFileSync(articlesPath, "utf8")) as ArticleIndexEntry[];
  const extensions = parseExtensions();

  // Branded 404 page — served by Vercel with a real 404 status for any path
  // that matches no prerendered file. Without this, unknown URLs used to fall
  // through to the SPA shell and returned 200 + indexable homepage markup,
  // which generated GSC Soft-404 / duplicate-content reports at scale.
  const notFoundHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Page Not Found (404) | ${SITE_NAME}</title>
<meta name="robots" content="noindex, follow" />
<meta name="description" content="The page you are looking for does not exist. Browse ExtensionTo's practical Chrome extension guides, comparisons, and reviews instead." />
<link rel="canonical" href="${SITE_URL}/404" />
<link rel="icon" type="image/png" href="/favicon.png" />
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b1220;color:#e6edf7}
  .card{max-width:560px;padding:48px 32px;text-align:center}
  h1{font-size:72px;margin:0 0 8px;color:#5ea0ff}
  h2{font-size:24px;margin:0 0 16px}
  p{line-height:1.6;color:#9fb0c9;margin:0 0 28px}
  a.btn{display:inline-block;margin:0 8px 8px;padding:12px 22px;border-radius:10px;background:#2f6fed;color:#fff;text-decoration:none;font-weight:600}
  a.btn.ghost{background:transparent;border:1px solid #3b4a63;color:#c8d6ea}
</style>
</head>
<body>
<main class="card">
  <h1>404</h1>
  <h2>This page could not be found</h2>
  <p>The URL may have been moved, renamed, or never existed. All of our guides live in one place &mdash; start from the blog or the homepage.</p>
  <a class="btn" href="/">Go to homepage</a>
  <a class="btn ghost" href="/blog">Browse all guides</a>
</main>
</body>
</html>
`;
  await fs.writeFile(path.join(DIST_DIR, "404.html"), notFoundHtml, "utf8");


  const homeDescription = "Discover powerful Chrome extensions built to boost productivity, enhance security, and transform how you browse the web.";
  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/og-image.png`,
        description:
          "ExtensionTo is a Chrome extensions review and recommendation hub with practical guides for productivity, security, and faster browsing.",
      },
    ],
  };
  const allLanguageHomeAlternates: { lang: SiteLang; url: string }[] = [
    { lang: "en", url: `${SITE_URL}/` },
    { lang: "fr", url: `${SITE_URL}/fr` },
    { lang: "es", url: `${SITE_URL}/es` },
    { lang: "pt", url: `${SITE_URL}/pt` },
    { lang: "ar", url: `${SITE_URL}/ar` },
  ];
  // EN home — explicitly pass lang="en" so buildHead emits og:locale=en_US plus
  // og:locale:alternate entries for fr/es. The previous buildHead did not emit
  // either tag, so social scrapers had no language hint for the prerendered HTML.
  const homeHtml = replaceRoot(replaceHead(template, buildHead({ title: "Powerful Chrome Extensions for Productivity", description: homeDescription, canonicalPath: "/", schema: homeSchema, alternateLanguages: allLanguageHomeAlternates, lang: "en" })), buildHomeBody(articles));
  await fs.writeFile(path.join(DIST_DIR, "index.html"), homeHtml, "utf8");

  const blogDescription = "Practical Chrome extension guides, comparisons, and reviews for productivity, privacy, performance, and accessibility.";
  const allLanguageBlogAlternates: { lang: SiteLang; url: string }[] = [
    { lang: "en", url: `${SITE_URL}/blog` },
    { lang: "fr", url: `${SITE_URL}/fr/blog` },
    { lang: "es", url: `${SITE_URL}/es/blog` },
    { lang: "pt", url: `${SITE_URL}/pt/blog` },
    { lang: "ar", url: `${SITE_URL}/ar/blog` },
  ];
  await writeRoute("/blog", template, "Chrome Extension Guides and Reviews", blogDescription, buildBlogBody(articles), "website", undefined, allLanguageBlogAlternates, "en");
  await writeRoute("/privacy", template, "Privacy Policy", "How extensionto.com handles information: analytics, advertising cookies, localStorage, the contact email, and your rights.", buildSectionedBody("Privacy Policy", PRIVACY_SECTIONS, LAST_UPDATED), "website", undefined, undefined, "en");
  await writeRoute("/terms", template, "Terms of Service", "Terms for using extensionto.com: the guides are informational, extensions are provided as-is through the Chrome Web Store, and third-party links are outside our control.", buildSectionedBody("Terms of Service", TERMS_SECTIONS, LAST_UPDATED), "website", undefined, undefined, "en");
  await writeRoute("/editorial-policy", template, "Editorial Policy and Standards", "How ExtensionTo compiles and maintains its Chrome extension guides from public information and product documentation.", buildEditorialPolicyBody(), "website", undefined, undefined, "en");
  await writeRoute("/about", template, "About ExtensionTo", "ExtensionTo publishes nine free Chrome extensions and a large library of practical guides — compiled from public documentation, with an explicit editorial method.", buildSectionedBody("About ExtensionTo", ABOUT_SECTIONS), "website", undefined, undefined, "en");
  await writeRoute("/contact", template, "Contact ExtensionTo", `Reach the ExtensionTo team by email at ${CONTACT_EMAIL} or through the site contact form.`, `<main><article><h1>Contact Us</h1><p>Questions about a guide, an extension, a correction, or your data? The most reliable way to reach the ExtensionTo team is email: <a href="mailto:${escapeHtml(CONTACT_EMAIL)}">${escapeHtml(CONTACT_EMAIL)}</a>.</p><p>You can also use the contact form on this page.</p><p><a href="/blog">Read the latest guides</a> · <a href="/">Back to ExtensionTo</a></p></article></main>`, "website", undefined, undefined, "en");
  const authorProfile = getEditorialProfileBySlug("james-mitchell");
  if (authorProfile) {
    const authorSchema = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: authorProfile.name,
      url: `${SITE_URL}/authors/james-mitchell`,
      image: `${SITE_URL}${authorProfile.image}`,
      jobTitle: authorProfile.role,
      description: authorProfile.bio,
      worksFor: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    };
    await writeRoute("/authors/james-mitchell", template, `${authorProfile.name} — ${authorProfile.role} | ${SITE_NAME}`, authorProfile.bio.slice(0, 160), buildAuthorBody(), "website", authorSchema, undefined, "en");
  }

  for (const extension of extensions) {
    const description = extension.longDescription || extension.description;
    const schema = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: extension.name,
      description,
      applicationCategory: "BrowserApplication",
      operatingSystem: "Chrome",
      url: `${SITE_URL}/extension/${extension.slug}`,
      downloadUrl: extension.storeUrl,
    };
    await writeRoute(`/extension/${extension.slug}`, template, `${extension.name} Chrome Extension`, description, buildExtensionBody(extension), "website", schema, undefined, "en");
  }

  console.log(`✅ Prerendered home, blog index, and ${extensions.length} extension pages.`);
  for (const lang of ["fr", "es", "pt", "ar"] as const) {
    await prerenderLocalizedContent(template, lang);
  }
}

main().catch((error) => {
  console.error("Static prerender failed:", error);
  process.exit(1);
});
