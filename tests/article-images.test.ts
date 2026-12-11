import { test } from "node:test";
import assert from "node:assert/strict";
import { removeOpeningFeaturedImage } from "../src/utils/articleImages";

const hero = "/content/images/example/featured.webp";
test("removes a duplicate hero after an introductory blockquote", () => {
  const body = `> Note\n\n<img src="${hero}" alt="Hero">\n\nIntroduction`;
  assert.equal(removeOpeningFeaturedImage(body, hero), "> Note\n\nIntroduction");
});
test("removes an opening Markdown hero, but not other images", () => {
  assert.equal(removeOpeningFeaturedImage(`![Hero](${hero})\n\nText`, hero), "Text");
  const body = `Text\n\n![Hero](${hero})`;
  assert.equal(removeOpeningFeaturedImage(body, hero), body);
  assert.equal(removeOpeningFeaturedImage(`![Other](/other.webp)`, hero), `![Other](/other.webp)`);
});
test("matches the image path literally", () => {
  const body = '<img src="/content/images/example/featuredXwebp">';
  assert.equal(removeOpeningFeaturedImage(body, hero), body);
});
