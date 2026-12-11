import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Clock, ArrowLeft, Tag, User, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO, { absoluteUrl, SITE_URL } from "@/components/SEO";
import ResponsiveArticleImage from "@/components/ResponsiveArticleImage";
import SchemaMarkup from "@/components/SchemaMarkup";
import DirectDownloadSection from "@/components/seo/DirectDownloadSection";
import VideoPlayer from "@/components/blog/VideoPlayer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/hooks/useLang";
import { useTranslation } from "react-i18next";
import yaml from "js-yaml";
import { getPartitionedPath, getLocalizedPartitionedPath, getLocalizedIndexPath, resolveImagePath, SupportedLocale } from "@/utils/articlePath";
import { detectExtensionFromContent } from "@/lib/autoExtensionLinker";
import { getExtensionBySlug, Extension } from "@/lib/extensionsData";
import { getEditorialProfile } from "@/lib/editorialProfiles";
import { selectRelatedArticles } from "@/lib/relatedArticles";
import ReactMarkdown from "react-markdown";
import { removeOpeningFeaturedImage } from "@/utils/articleImages";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

interface Article {
  id: string;
  title: string;
  seo_title?: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  category: string;
  tags: string[];
  keywords: string[];
  meta_description: string;
  canonicalPath?: string;
  published_at: string;
  updated_at?: string;
  read_time: number;
  author: string;
  views: number;
  related_extension_slug?: string;
  featured_video?: string;
  schema?: Record<string, unknown>;
  faq?: Array<{ question: string; answer: string }>;
}

const parseMarkdown = (text: string) => {
  const match = text.match(/^---([\s\S]*?)---([\s\S]*)$/);
  if (!match) return { frontmatter: {} as Partial<Article>, content: text };
  try {
    const frontmatter = yaml.load(match[1]) as Partial<Article>;

    // Clean up title and other fields from potential YAML artifacts
    if (frontmatter.title) {
      frontmatter.title = String(frontmatter.title).replace(/\s+/g, ' ').trim();
    }
    if (frontmatter.meta_description) {
      frontmatter.meta_description = String(frontmatter.meta_description).replace(/\s+/g, ' ').trim();
    } else if (frontmatter.excerpt) {
      frontmatter.meta_description = String(frontmatter.excerpt).replace(/\s+/g, ' ').trim();
    }

    const content = match[2].trim();
    return { frontmatter, content };
  } catch (e) {
    console.error("Error parsing frontmatter:", e);
    return { frontmatter: {} as Partial<Article>, content: text };
  }
};

const processArticleContent = (content: string, featuredImage?: string) => {
  if (!content) return "";
  let processed = removeOpeningFeaturedImage(content, featuredImage);

  if (featuredImage) {
    const cleanFeatured = featuredImage.replace(/^\/+/, "");

    const wpImageRegex = new RegExp(
      `<p>\\s*\\s*<\\/p>\\s*<figure\\s+class="wp-block-image\\s+size-large">\\s*<img\\s+src="[^"]*${cleanFeatured}[^"]*"\\s+alt="[^"]*"\\s*\\/>\\s*<\\/figure>\\s*<p>\\s*`,
      "i"
    );
    processed = processed.replace(wpImageRegex, "");

    const generalImgRegex = new RegExp(`^\\s*<img[^>]+src="[^"]*${cleanFeatured}[/"]*[^>]*>\\s*`, "i");
    processed = processed.replace(generalImgRegex, "");

    const mdImgRegex = new RegExp(`^\\s*!\\[[^\\]]*\\]\\([^)]*${cleanFeatured}[^)]*\\)\\s*`, "i");
    processed = processed.replace(mdImgRegex, "");
  }

  processed = processed.replace(/^<p>\s*\s*<\/p>\s*<figure\s+class="wp-block-image\s+size-large">\s*<img\s+src=""\s+alt=""\s*\/>\s*<\/figure>/i, "");

  processed = processed.replace(
    /<a[^>]*href=["'](https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})[^"']*)["'][^>]*>.*?<\/a>/gi,
    '<div class="aspect-video my-6 rounded-xl overflow-hidden border border-border"><iframe src="https://www.youtube-nocookie.com/embed/$2" title="Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="w-full h-full" loading="lazy"></iframe></div>'
  );

  return processed;
};

const slugToTitle = (slug: string): string => {
  return slug.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
};

/**
 * Extracts FAQ pairs from the article markdown body.
 * Looks for a "Frequently Asked Questions" H2 section (EN / FR / ES / PT / AR)
 * and collects `### Question?` headings together with their answer paragraphs.
 * Used as a fallback when the frontmatter `faq` field is empty, so Google
 * still receives FAQPage structured data for eligible articles.
 */
const extractFaqsFromMarkdown = (content: string): Array<{ question: string; answer: string }> => {
  if (!content) return [];
  const lines = content.split("\n");

  const faqSectionRe = /^##\s+(.*)$/;
  const isFaqSectionHeading = (text: string) =>
    /frequently asked questions|\bfaq\b|questions fr[ée]quentes|preguntas frecuentes|perguntas frequentes|أسئلة شائعة|常见问题/i.test(
      text
    );

  // Locate the FAQ H2 section (ends at the next H2)
  let faqStart = -1;
  let faqEnd = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(faqSectionRe);
    if (m) {
      if (faqStart === -1 && isFaqSectionHeading(m[1])) {
        faqStart = i;
      } else if (faqStart !== -1) {
        faqEnd = i;
        break;
      }
    }
  }
  if (faqStart === -1) return [];

  const stripMarkdown = (s: string) =>
    s
      .replace(/\{#[\w-]+\}/g, "") // {#anchor} suffixes
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // [text](url) -> text
      .replace(/[*_~`]+/g, "") // bold / italic / code marks
      .replace(/\s+/g, " ")
      .trim();

  const faqs: Array<{ question: string; answer: string }> = [];
  let current: { question: string; answer: string } | null = null;

  for (let i = faqStart + 1; i < faqEnd && faqs.length < 10; i++) {
    const line = lines[i];
    const h3 = line.match(/^###\s+(.*)$/);
    if (h3) {
      if (current && current.answer) faqs.push(current);
      const q = stripMarkdown(h3[1]);
      // Only question-like headings count as FAQs (skips "Related Guides", "Sources", ...)
      current = /[?؟]\s*$/.test(q) ? { question: q, answer: "" } : null;
      continue;
    }
    if (
      current &&
      line.trim() &&
      !line.startsWith("#") &&
      !line.startsWith("|") &&
      !line.startsWith("![")
    ) {
      current.answer += (current.answer ? " " : "") + stripMarkdown(line);
    }
  }
  if (current && current.answer && faqs.length < 10) faqs.push(current);

  return faqs.filter((f) => f.question.length > 10 && f.answer.length > 20);
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const activeLang = useLang();
  const { t } = useTranslation();
  const lang = activeLang === "en" ? undefined : activeLang;
  const routePrefix = lang ? `/${lang}` : "";
  const [article, setArticle] = useState<Partial<Article> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [matchedExtension, setMatchedExtension] = useState<Extension | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [notYetTranslated, setNotYetTranslated] = useState(false);
  const [availableHreflangLanguages, setAvailableHreflangLanguages] = useState<("en" | SupportedLocale)[]>(["en"]);

  const instantTitle = slug ? slugToTitle(slug) : "Loading Article";

  const fetchArticle = useCallback(async () => {
    if (!slug) { setLoading(false); setNotFound(true); return; }
    setLoading(true); setNotFound(false); setNotYetTranslated(false); setError(null);

    try {
      // Always load the English index first -- it's the source of truth for
      // taxonomy/canonical slug even when rendering a translated page, and
      // it's what related-article suggestions and the English fallback link
      // are built from.
      const indexRes = await fetch("/content/articles-index.json");
      let matched: Article | null = null;
      let allArticles: Article[] = [];

      if (indexRes.ok) {
        allArticles = await indexRes.json() as Article[];
        const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
        matched = allArticles.find(a => a.slug === normalizedSlug || a.id === slug) || null;
      }

      // A translation can remain published after its English original was
      // merged. Only advertise language versions that actually exist.
      const hreflangLanguages: ("en" | SupportedLocale)[] = matched ? ["en"] : [];
      const alternateSlug = matched?.slug || slug;
      const localizedAvailability = await Promise.all((['fr', 'es', 'pt', 'ar'] as const).map(async (locale) => {
        try {
          const response = await fetch(getLocalizedIndexPath(locale));
          if (!response.ok) return null;
          const localizedArticles = await response.json() as Partial<Article>[];
          return localizedArticles.some((entry) => entry.slug === alternateSlug) ? locale : null;
        } catch {
          return null;
        }
      }));
      for (const locale of localizedAvailability) {
        if (locale) hreflangLanguages.push(locale);
      }
      setAvailableHreflangLanguages([...new Set(hreflangLanguages)]);

      if (matched) {
        if (!lang) setArticle(matched);
        const routePrefix = lang ? `/${lang}` : "";
        if (matched.slug !== slug) { window.history.replaceState(null, '', `${routePrefix}/blog/${matched.slug}`); }

      }

      const fetchSlug = matched ? matched.slug : slug;

      let localizedEntry: Partial<Article> | null = null;
      if (lang) {
        try {
          const locIndexRes = await fetch(getLocalizedIndexPath(lang));
          if (locIndexRes.ok) {
            const locArticles = await locIndexRes.json() as Partial<Article>[];
            localizedEntry = locArticles.find(a => a.slug === fetchSlug) || null;
          }
        } catch {
          // fall through to "not yet translated" handling below
        }
        if (!localizedEntry) {
          // Graceful fallback: this article exists in English but has no
          // translation yet. Show a clear message + link rather than a
          // soft-404 -- never leave a URL from a translated sitemap pointing
          // at a blank/broken page.
          setNotYetTranslated(true);
          setArticle(matched);
          setLoading(false);
          return;
        }
      }

      const path = lang
        ? getLocalizedPartitionedPath(fetchSlug, lang)
        : getPartitionedPath(fetchSlug);
      const response = await fetch(path);
      const isHtml = response.headers.get("Content-Type")?.includes("text/html");

      if (!response.ok || isHtml) {
        if (response.status === 404 || isHtml) {
          if (matched) { setError(`Content file missing or invalid for article: ${matched.slug}`); } else { setNotFound(true); }
          return;
        }
        throw new Error(`Failed to fetch article content: ${response.statusText}`);
      }
      
      const text = await response.text();
      const { frontmatter, content } = parseMarkdown(text);
      const processedContent = processArticleContent(content, localizedEntry?.featured_image || matched?.featured_image || frontmatter.featured_image);
      // IMPORTANT: never let a frontmatter `slug` field override the routing slug.
      // Some legacy content files have a corrupted multi-line `slug:` value in
      // their YAML frontmatter (a leftover from a past migration bug). The URL
      // the visitor/crawler actually landed on (matched.slug from the index, or
      // the URL param as a fallback) must always win, or the canonical tag and
      // any generated links end up pointing at a URL that doesn't exist.
      // The site's article-index.json is the single source of truth for this
      // article's metadata (title, slug, category, description, etc.) -- it's
      // what actually gets curated/fixed over time. Individual markdown files
      // can carry stale copies of these same fields from whenever they were
      // first imported (a recurring class of bug: a corrected index entry got
      // silently undone by frontmatter reasserting the old value at
      // hydration). To make this whole class of bug impossible rather than
      // patching it field-by-field, `matched` now always wins over
      // `frontmatter` for any key both objects define. Frontmatter is only
      // used to fill in fields the index doesn't carry at all (seo_title,
      // related_extension_slug, featured_video, schema, etc.) plus the
      // rendered article body.
      const fullArticle = {
        ...frontmatter,
        ...(matched || {}),
        // When rendering a translated page, the localized index entry's
        // title/description/excerpt must win over the English matched
        // entry's -- otherwise a French/Spanish page would show an English
        // title with a French body, which is exactly the "half-translated"
        // sloppiness a professional multilingual site never ships.
        ...(localizedEntry || {}),
        // matched.slug can theoretically be missing/malformed if the index
        // lookup failed; fall back to the URL param rather than trust
        // frontmatter's (potentially corrupted) slug either way.
        slug: (matched?.slug || fetchSlug || slug || "").toString().trim().split(/\s+/)[0],
        content: processedContent,
      } as Article;
      setRelatedArticles(!lang && matched ? selectRelatedArticles(matched, allArticles, content) : []);
      setArticle(fullArticle);

      const extSlug = (frontmatter as Record<string, unknown>).related_extension_slug as string | undefined;
      let detectedExt = extSlug ? getExtensionBySlug(extSlug) || null : null;
      if (!detectedExt) {
        detectedExt = detectExtensionFromContent(fullArticle.title || "", fullArticle.content || "", fullArticle.keywords || []);
      }
      setMatchedExtension(detectedExt);
    } catch (error) {
      console.error("Error fetching article:", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [lang, slug]);

  useEffect(() => { if (slug) { fetchArticle(); } }, [slug, fetchArticle]);

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-32 text-center">
          <h2 className="mb-4 text-2xl font-bold text-destructive">{t("blog.content_unavailable")}</h2>
          <p className="mb-6 text-muted-foreground">{error}</p>
          <Link to={`${routePrefix}/blog`}><Button><ArrowLeft className="mr-2 h-4 w-4 rtl:rotate-180" />{t("blog.back_to_blog")}</Button></Link>
        </div>
        <Footer />
      </div>
    );
  }

  if (notFound && !loading) {
    return (
      <div className="min-h-screen bg-background"><Navbar /><div className="container mx-auto px-4 pt-32 text-center"><h2 className="text-2xl font-bold mb-4">{t("blog.not_found")}</h2><Link to={`${routePrefix}/blog`}><Button>{t("blog.back_to_blog")}</Button></Link></div><Footer /></div>
    );
  }

  if (notYetTranslated && !loading) {
    const fallbackMsg: Record<string, { heading: string; body: string; cta: string }> = {
      fr: {
        heading: "Traduction pas encore disponible",
        body: "Cet article n'a pas encore de version française. Vous pouvez le lire en anglais en attendant.",
        cta: "Lire en anglais",
      },
      es: {
        heading: "Traducción aún no disponible",
        body: "Este artículo todavía no tiene una versión en español. Mientras tanto, puedes leerlo en inglés.",
        cta: "Leer en inglés",
      },
      pt: {
        heading: "Tradução ainda não disponível",
        body: "Este artigo ainda não tem uma versão em português. Enquanto isso, você pode lê-lo em inglês.",
        cta: "Ler em inglês",
      },
      ar: {
        heading: "الترجمة غير متاحة بعد",
        body: "لا تتوفر نسخة عربية من هذا المقال بعد. يمكنك قراءته باللغة الإنجليزية مؤقتاً.",
        cta: "القراءة باللغة الإنجليزية",
      },
    };
    const msg = fallbackMsg[lang || "fr"];
    return (
      <div className="min-h-screen bg-background">
        <SEO title={msg.heading} noindex canonicalPath={`/blog/${slug}`} lang={lang || "fr"} />
        <Navbar />
        <div className="container mx-auto px-4 pt-32 text-center">
          <h2 className="text-2xl font-bold mb-4">{msg.heading}</h2>
          <p className="text-muted-foreground mb-6">{msg.body}</p>
          <Link to={`/blog/${slug}`}><Button>{msg.cta}</Button></Link>
        </div>
        <Footer />
      </div>
    );
  }

  if (loading) { return <div className="min-h-screen bg-background"><Navbar /><div className="text-center pt-32">{t("blog.loading")}</div><Footer /></div>; }

  const editorialProfile = getEditorialProfile(article.author);

  const schemaData = article.title ? {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.title,
    "description": article.meta_description || article.excerpt,
    "image": article.featured_image ? absoluteUrl(resolveImagePath(article.featured_image)) : undefined,
    "articleSection": article.category || undefined,
    "inLanguage": lang || "en",
    "author": {
      "@type": editorialProfile.type,
      "name": editorialProfile.name,
      "url": absoluteUrl(editorialProfile.url),
      "image": absoluteUrl(resolveImagePath(editorialProfile.image))
    },
    "datePublished": article.published_at,
    "dateModified": article.updated_at || article.published_at,
    "publisher": {
      "@type": "Organization",
      "name": "ExtensionTo",
      "logo": {
        "@type": "ImageObject",
        "url": absoluteUrl("/og-image.png")
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": absoluteUrl(`${routePrefix}/blog/${article.slug}`)
    }
  } : null;

  const breadcrumbData = article.title ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": t("nav.home"),
        "item": SITE_URL
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": t("nav.blog"),
        "item": absoluteUrl(`${routePrefix}/blog`)
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": article.title,
        "item": absoluteUrl(`${routePrefix}/blog/${article.slug}`)
      }
    ]
  } : null;

  // Prefer frontmatter `faq`; fall back to FAQs auto-extracted from the markdown body
  // so articles with an FAQ section still emit FAQPage structured data.
  const extractedFaqs =
    article.faq?.length ? article.faq : extractFaqsFromMarkdown(article.content || "");

  const faqData = extractedFaqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: extractedFaqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        })),
      }
    : null;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={article.seo_title || article.title}
        description={article.meta_description || article.excerpt || undefined}
        canonicalPath={article.canonicalPath || `/blog/${article.slug}`}
        noindex={Boolean(article.canonicalPath && article.canonicalPath !== `/blog/${article.slug}`)}
        ogType="article"
        articlePublishedTime={article.published_at}
        articleModifiedTime={article.updated_at || article.published_at}
        articleAuthor={editorialProfile.name}
        lang={activeLang}
        hreflangLanguages={availableHreflangLanguages}
        ogImage={
          article.featured_image
            ? absoluteUrl(resolveImagePath(article.featured_image))
            : undefined
        }
      />
      {schemaData && <SchemaMarkup data={schemaData} />}
      {breadcrumbData && <SchemaMarkup data={breadcrumbData} />}
      {faqData && <SchemaMarkup data={faqData} />}
      <Navbar />
      <main className="pt-24 pb-16">
        <article className="container mx-auto max-w-4xl px-4">
          <Link to={`${routePrefix}/blog`}><Button variant="ghost" className="mb-8"><ArrowLeft className="mr-2 h-4 w-4 rtl:rotate-180" />{t("blog.back_to_blog")}</Button></Link>
          <header className="mb-8">
            <h1 className="mb-4 font-heading text-3xl font-bold md:text-5xl">{article.title}</h1>
            {article.content && article.content.includes("/extension/") && (
              <p className="mb-4 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-sm text-muted-foreground">
                ExtensionTo publishes some of the extensions mentioned in this article.
              </p>
            )}
            <div className="rounded-xl border border-border/60 bg-card/60 p-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-3">
                <img
                  src={resolveImagePath(editorialProfile.image)}
                  alt={`${editorialProfile.name} author portrait`}
                  width={48}
                  height={48}
                  loading="lazy"
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-border"
                />
                <div>
                  <p>
                    {t("blog.written_by")} <Link to={editorialProfile.url} className="font-medium text-foreground hover:text-primary">{editorialProfile.name}</Link>
                  </p>
                  <p className="mt-0.5">{editorialProfile.role}</p>
                </div>
              </div>
              <p className="mt-1">
                {t("blog.published")} {article.published_at ? new Date(article.published_at).toLocaleDateString(activeLang) : ""}
                {article.updated_at && ` · ${t("blog.updated")} ${new Date(article.updated_at).toLocaleDateString(activeLang)}`}
                {" · "}<Link to="/editorial-policy" className="text-primary hover:underline">{t("blog.review_methodology")}</Link>
              </p>
            </div>
          </header>

          {article.featured_image && (
            <div className="mb-8 overflow-hidden rounded-xl bg-muted aspect-video">
              <ResponsiveArticleImage
                src={resolveImagePath(article.featured_image)}
                alt={article.title}
                width={1200}
                height={675}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="prose prose-lg dark:prose-invert max-w-none prose-table:border-collapse prose-th:border prose-th:border-border prose-th:p-3 prose-th:bg-muted prose-td:border prose-td:border-border prose-td:p-3">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
              {article.content}
            </ReactMarkdown>
          </div>
        </article>
        {relatedArticles.length > 0 && (
          <section aria-labelledby="related-reading-heading" className="container mx-auto mt-12 max-w-4xl border-t border-border px-4 pt-8">
            <h2 id="related-reading-heading" className="text-2xl font-bold tracking-tight">Related reading</h2>
            <p className="mt-2 text-muted-foreground">Explore more guides on this topic.</p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((item) => (
                <li key={item.slug}>
                  <Link to={`/blog/${item.slug}`} className="block h-full rounded-xl border border-border bg-card p-5 font-medium transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                    {item.title} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default BlogPost;