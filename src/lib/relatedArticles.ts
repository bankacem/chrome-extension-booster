/** Shared by the client and static prerenderer so recommendations remain crawlable. */
export interface RelatedArticle {
  slug: string;
  title: string;
  category?: string;
  tags?: string[];
  canonicalPath?: string;
}

// General site vocabulary is not, by itself, evidence of a shared subject.
const STOP = new Set(`a an and any are as at best browser browsers chrome complete extension extensions for from guide how in is of on or the to tools using vs what with 2024 2025 2026 2027 your setup security limits privacy work before access check checklist safety works picks safe source sources download install installing complete review explained ultimate need different use using features full step steps easy find make how why works 2026 pro like edit not working fixes that actually without leaving tab page pages site instantly power unlocking unlock experience browsing faster free best only essential need survive full potential complete ultimate comprehensive right better everywhere 2026`.split(' '));
const words = (text: string) => new Set((text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w: string) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w)));
const tagKey = (tag: string) => [...words(tag)].sort().join(' ');

// Hand-picked starting points for the recently reviewed guides; missing targets are ignored.
const CURATED: Record<string, string[]> = {
  'safari-extensions-guide-2026': ['firefox-android-extensions-guide', 'mobile-browsers-that-support-chrome-extensions', 'what-is-a-browser-extension-2026'],
  'kiwi-browser-download-install-guide-2026': ['kiwi-browser-review-2026', 'kiwi-browser-extensions-guide', 'firefox-android-extensions-guide'],
  'chrome-remote-desktop-extension-guide-2026': ['best-chrome-extensions-for-remote-workers-2026', 'chrome-extension-permissions-guide', 'what-is-a-browser-extension-2026'],
  'what-is-a-browser-extension-2026': ['chrome-extension-permissions-guide', 'finding-the-right-browser-extension-for-you', 'chrome-manifest-v3-migration-guide-what-users-need-to-know'],
  'chrome-manifest-v3-migration-guide-what-users-need-to-know': ['manifest-v3-adblock-chrome-guide', 'chrome-extension-permissions-guide', 'what-is-a-browser-extension-2026'],
  'best-chrome-extensions-for-remote-workers-2026': ['chrome-remote-desktop-extension-guide-2026', 'chrome-extension-permissions-guide', 'what-is-a-browser-extension-2026'],
  'chrome-extension-permissions-guide': ['chrome-extension-clipboard-permission-guide', 'what-is-a-browser-extension-2026', 'chrome-manifest-v3-migration-guide-what-users-need-to-know'],
  'chrome-logger-debugging-guide': ['pro-developer-chrome-extensions', 'step-by-step-chrome-extensions-tutorial-building-for-the-2025-manifest-v3-era', 'chrome-extension-permissions-guide'],
  'java-plugins-chrome-compatibility-guide': ['what-is-a-browser-extension-2026', 'pro-developer-chrome-extensions', 'chrome-extension-permissions-guide'],
  'vpn-article10-windscribe-review': ['best-vpn-extensions-chrome-2026', 'vpn-article3-protonvpn-free-review', 'vpn-article9-tunnelbear-review'],
};

export function selectRelatedArticles<T extends RelatedArticle>(current: T, articles: T[], _content: string, limit = 3): T[] {
  const curated = CURATED[current.slug];
  if (curated) {
    return curated.flatMap(slug => {
      const match = articles.find(a => a.slug === slug && a.slug !== current.slug && (!a.canonicalPath || (a.canonicalPath === `/blog/${a.slug}` || a.canonicalPath === `https://extensionto.com/blog/${a.slug}`)));
      return match ? [match] : [];
    }).slice(0, limit);
  }
  const titleWords = words(current.title || '');
  const tags = new Set((current.tags || []).map(tagKey).filter(Boolean));
  const candidates = articles.flatMap(candidate => {
    if (!candidate.slug || !candidate.title || candidate.slug === current.slug) return [];
    if (candidate.canonicalPath && candidate.canonicalPath !== `/blog/${candidate.slug}` && candidate.canonicalPath !== `https://extensionto.com/blog/${candidate.slug}`) return [];
    const otherWords = words(candidate.title);
    const overlap = [...titleWords].filter(word => otherWords.has(word)).length;
    const sharedTags = (candidate.tags || []).map(tagKey).filter(tag => tag && tags.has(tag));
    // A category alone and a generic shared term are too weak to justify a link.
    if (overlap < 2 && !(overlap >= 1 && sharedTags.some(tag => tag.includes(" ")))) return [];
    const score = overlap * 3 + Math.min(new Set(sharedTags).size, 3) * 3 + (candidate.category && candidate.category === current.category ? 1 : 0);
    return [{ candidate, score }];
  });
  candidates.sort((a, b) => b.score - a.score || a.candidate.slug.localeCompare(b.candidate.slug));
  return candidates.slice(0, limit).map(item => item.candidate);
}
