/** Remove only a duplicate hero at the start of the body (optionally after
 * introductory Markdown blockquotes). Images elsewhere are editorial content. */
export function removeOpeningFeaturedImage(content: string, featuredImage?: string): string {
  if (!featuredImage) return content;
  const image = featuredImage.replace(/^\/+/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefix = "^(\\s*(?:(?:>[^\\n]*\\n)+\\s*)?)";
  const html = new RegExp(`${prefix}<img\\b(?=[^>]*\\bsrc=["']/?${image}["'])[^>]*>\\s*`, "i");
  const markdown = new RegExp(`${prefix}!\\[[^\\]]*\\]\\(/?${image}(?:\\s+["'][^"']*["'])?\\)\\s*`, "i");
  const withoutHtml = content.replace(html, "$1");
  return withoutHtml !== content ? withoutHtml : content.replace(markdown, "$1");
}
