# ExtensionTo duplicate consolidation + CTR rewrites — plan (2026-12-09)

Branch: `consolidate-duplicates-dec09` (from `origin/main` @ 47a467666, merge of PR #575).
Status: **PREP ONLY.** Nothing pushed, no PR opened, no article files deleted.
This branch contains: 3 merged-guide drafts, 7 frontmatter/index rewrites (see §7),
and this plan doc. The merge PR is a later step for the parent + the user's Merge tap.

## 1. What the audit corrected

The Search Console analysis listed several URLs as "duplicates", but most of them are
**legacy URLs that already 301** (live 308) via `vercel.json`'s 933 redirects from the
March 2026 cleanup — they are not live articles. The real live duplication is:

- Cluster A (Chrome memory/speed): **4 live articles** on the same topic.
- Cluster B (popup blocker): **3 live articles** on the same topic.
- Cluster C (adblock on Android): **1 live survivor + 1 orphan file** (invisible:
  not in `articles-index.json`, not in the sitemap).
- 1 dead URL returning 404 with 621 impressions (see §6).

## 2. How this site handles removed URLs

- **Redirects live in `vercel.json`** (`"redirects"` array, `"permanent": true`).
  A `permanent: true` entry returns **308** live (verified with curl on every
  cluster redirect below). New 301s for deleted slugs go here.
- **Alternative: `canonicalPath` frontmatter** — `BlogPost.tsx` renders a
  `<link rel="canonical">` (and noindex) when `canonicalPath` points at another
  slug. Use **either** a 301 **or** `canonicalPath`, never both on the same URL.
  The plan below uses 301s everywhere (cleaner: the old URL disappears from the
  index entirely instead of lingering as a noindexed page).
- **Deleting a file is not enough**: the slug must also leave
  `public/content/articles-index.json` (BlogPost resolves articles through the
  index) and the sitemap regenerates from the index. The merge PR must check
  both after deleting files.
- **Redirect-target trap (cluster A):** the legacy URL
  `…-smoother-browsing-experience-mll9bs7lmue` currently 301s to
  `how-to-fix-chrome-high-memory-usage-2026`, a non-survivor that will be
  deleted. The merge PR **must re-point that redirect to the survivor** or it
  will 301 into a 404.

## 3. Cluster A — Chrome memory / speed

**Survivor:** `how-to-fix-chrome-high-memory-usage-the-ultimate-2026-speed-up-guide`
(1,705 words; 1,805 imp, pos 8.6, 0 clicks; already receives the
`-reducing-browser-memory-leaks` redirect, 1,611 imp, pos 8.8).

**Merged draft:** `MERGED-DRAFT-cluster-a-memory.md` (4,500 body words).
Keeps the survivor's title/slug/category/keywords/image. Merges: the survivor's
ranked 9-fix structure + measured RAM-saved table (Memory Saver ~3.6 GB / 39%;
stacked first four fixes 9.2 → 3.9 GB, 58% — both figures verified in the
`how-to-fix-chrome-high-memory-usage-2026` source); why-RAM architecture,
component table, GPU-process section, Windows 11 leak fixes, `chrome://discards` /
`chrome://flags`, profiles, out-of-memory troubleshooting from the complete guide;
factors, Task Manager detail, Edge/Firefox/Brave/Safari benchmarks from the
RAM-management guide. Cut to hit the word target: survivor's decision table and
Related Guides list, complete guide's compare matrix, RAM guide's factors table.
First-person testing voice, comparison table, 6 FAQs, verified companions only.
No Glasp / DarkFlow mentions (grep-verified).

| Non-survivor (delete in merge PR) | Words | SC (imp / pos) | Notes |
|---|---|---|---|
| `how-to-fix-chrome-high-memory-usage-2026-complete-guide` | 4,051 | 133 / 42.7 | Rendered meta OK (158); content merged |
| `how-to-fix-chrome-high-memory-usage-2026` | 2,181 | 2 / 10.5 | Receives `-mll9bs7lmue` legacy URL (244 imp, pos 8.2) — re-point that redirect to the survivor |
| `ultimate-chrome-ram-memory-management-guide` | 4,428 | 183 / 7.4 | Rendered meta only 77 chars, generic; content merged |

**Kept separate (not duplicates):** `how-to-speed-up-a-slow-chrome-browser`
(2,837 words; broader speed guide, 7 fixes + diagnosis) and
`best-memory-saver-extension-for-chrome-4` (3,954 words; roundup, 6-click earner).

**Merge-PR actions (A):** replace the survivor file's body with draft A → add 3×
301s in `vercel.json` (non-survivors → survivor) → re-point the `-mll9bs7lmue`
redirect to the survivor → delete the 3 non-survivor `.md` files.

## 4. Cluster B — Popup blocker

**Survivor:** `best-free-popup-blocker-for-chrome-2026`
(2,701 words; pos 6.0, 2 imp; already receives 2 legacy redirects:
`-installation-setup-guide` and `-mll9brzi0mt`, both verified 308 → survivor).

**Merged draft:** `MERGED-DRAFT-cluster-b-popup.md` (3,993 body words).
Keeps the survivor's title/slug/category/keywords/image. Merges: pop-up
types/security, why-dedicated, key features, premium options (Total Adblock
~$30/yr, Malwarebytes Browser Guard $30/yr) from the partial; the 8-blocker
comparison table, Light Popup Blocker winner verdict, competitor weaknesses
(AdBlock Plus, Poper Blocker, AdGuard), layered uBlock + Light setup and configure
steps, CWS-linked companion table from the master guide. Cut as redundant: "Best
free blockers in detail", framework comparison table, install-steps section
(duplicated "How to configure"), "Troubleshooting common issues", "Beyond pop-ups".
First-person testing voice, 6 FAQs, verified companions only. No Glasp / DarkFlow.

**⚠️ Draft retitle (fixed during verification):** the merged comparison table
covers **8** options (built-in + 7 extensions) and the body says "all eight
blockers", so the draft's title was corrected 6 → **8 Compared**
(`seo_title` + `title`, and `description`/`meta_description` now say
"built-in settings vs 7 extensions", 157 chars). The live survivor still says
"6 Compared" until the draft replaces it — that is expected.

| Non-survivor (delete in merge PR) | Words | SC (imp / pos) | Notes |
|---|---|---|---|
| `pop-up-blocker-for-chrome-partial` | 3,409 | 2,238 / 37.0 | Ugly slug, full article; content merged |
| `chrome-popup-blocker-master-guide` | 2,071 | 99 / 44.4 | Rendered meta OK (147); content merged |

**Related live articles, keep:** `discover-the-best-popup-blocker-for-android`,
`light-popup-blocker-a-lighter-ad-blocker`,
`why-light-popup-blocker-is-better-than-heavy-adblockers-6`.

**Merge-PR actions (B):** replace the survivor file's body with draft B → add 2×
301s in `vercel.json` (non-survivors → survivor) → delete the 2 non-survivor
`.md` files.

## 5. Cluster C — Adblock on Android

**Survivor:** `adblock-chrome-android-complete-guide-2026`
(6,432 words; self-canonical; own row 131 imp, pos 62.7; already receives all
four legacy redirects below, verified 308 → survivor).

| Legacy URL (already 301 → survivor, no action) | SC (imp / pos) |
|---|---|
| `unlock-ad-free-browsing-on-android-the-power-of-extension-google-chrome-adblock-android-professional-tool-overview` | 1,581 / 51.6 (3 clicks) |
| `unlocking-ad-free-browsing-the-best-adblock-for-chrome-on-android-mm3scomswm6` | 907 / 43.3 |
| `unlocking-ad-free-browsing-the-ultimate-guide-to-adblock-in-chrome-android-mm3scos4n36` | — (no SC row) |
| `how-to-block-ads-on-chrome-android-a-step-by-step-guide-to-ad-free-browsing-mmtld1z2kti` | — (no SC row) |

**Merged draft:** `MERGED-DRAFT-cluster-c-adblock-android.md` (7,197 body words).
Survivor kept intact **plus only** the Top-5 section from the orphan article
(uBlock Origin Lite, AdGuard, Total Adblock, Blokada, Ghostery + comparison
table, deduped against Kiwi/Quetta/Firefox/DNS/Samsung). The survivor's
mid-article companion section was removed and the template companion section
expanded to the 9 verified names; DarkFlow and NightShield Pro rows removed from
the products table. FAQ reformatted to `###` headings. No Glasp / DarkFlow.

**Orphan (delete the FILE in the merge PR — do not delete in this task):**
`unlocking-ad-free-browsing-the-best-adblock-for-chrome-on-android`
(4,085 words; exists as a file but **not** in `articles-index.json` and **not**
in the sitemap, so it is effectively invisible today; its Top-5 section is now
in draft C). Its install steps (enable unknown sources, download an APK) were
deliberately NOT merged — they contradict the survivor's Play Store / Web Store
setup. Its "uBlock Origin Lite is the top pick" claim was reframed with the
survivor's MV3 caveat (full uBlock Origin on Kiwi/Firefox is stronger).

**Kept separate:** `best-adblock-browser-for-android-2026` (2,433 words; roundup,
different angle).

**Merge-PR actions (C):** replace the survivor file's body with draft C → delete
the orphan `.md` file. No new redirects needed (no live non-survivor URLs).

## 6. Dead URL (404 with traffic)

`10-essential-chrome-extensions-to-actually-secure-your-browser-a-2025-guide-comprehensive-feature-review`
— **621 imp, pos 10.1, 0 clicks**, returns **404**. Not in the index or sitemap;
its file does not exist — it was deleted as one of "24 duplicate articles" in
commit `95e5f1d5d` with no redirect.
**Merge-PR action:** add a 301 in `vercel.json` →
`10-best-chrome-security-extensions-2026-protect-your-browser-today` (3,593 words,
closest live target). No rewrite possible on a dead URL.

## 7. CTR rewrites — top-10 ranking zero-click pages (analysis §Problem 2)

Rule used: title < 60 chars (exact query / number first); description 150–160
chars (one key fact + what the reader gets, never generic, never under 80, no
clickbait). Google renders `seo_title` / `meta_description` (BlogPost.tsx),
not `title` / `description` — rewrites target the rendered fields; `description`
was synced where it differed.

| # | Page (SC row) | Old → New | Status |
|---|---|---|---|
| 1 | `how-to-fix-chrome-high-memory-usage-the-ultimate-2026-speed-up-guide` (1,805 imp, pos 8.6) | meta 105 → **156**: "Chrome eating your RAM? Nine fixes to try in 2026 — Memory Saver, extension audits, Task Manager triage, and tab suspension, with measured results for each." | ✅ APPLIED (frontmatter + index) |
| 2 | `…-speed-up-guide-reducing-browser-memory-leaks` (1,611 imp, pos 8.8) | Legacy URL, already 301 → survivor (row 1). No live page to rewrite. | — already redirected |
| 3 | `10-essential-…-a-2025-guide-comprehensive-feature-review` (621 imp, pos 10.1) | Dead 404. No rewrite possible; 301 to the security roundup in the merge PR (§6). | — redirect in merge PR |
| 4 | `is-ghostery-safe-…-mmb7srbz193` (490 imp, pos 11.2) | Legacy URL, already 301 → clean Ghostery slug. Clean slug's rendered fields already fine (57 / 138). | — already redirected; no rewrite |
| 5 | `how-to-speed-up-a-slow-chrome-browser` (327 imp, pos 9.9) | meta 138 → **158**; `description` "eight measurable fixes" → "**seven** measurable fixes" (title/meta say 7; body has 7 fixes + 1 diagnosis). | ✅ APPLIED (frontmatter + index) |
| 6 | `pro-productivity-chrome-extensions-the-2025-toolkit` (321 imp, pos 6.5) | seo_title 50 → **54** ("9 Productivity Chrome Extensions That Save Time (2026)"); meta 138 → **157**; index excerpt 2025 → 2026. | ✅ APPLIED (frontmatter + index) |
| 7 | `…-smoother-browsing-experience-mll9bs7lmue` (244 imp, pos 8.2) | Legacy URL, already 301 → cluster-A non-survivor (to be deleted; re-point to survivor in merge PR, §2). No rewrite. | — already redirected |
| 8 | `ultimate-chrome-ram-memory-management-guide` (183 imp, pos 7.4) | Non-survivor, merged away in cluster A. Old meta 77 chars generic; no rewrite — the page dies with the merge. | — merged away |
| 9 | `webpage-screenshot-chrome-2025-to-capturing-web-pages-like-a-pro-review-is-it-the-best-tool` (46 imp, pos 7.1) | Legacy URL, already 301 → `webpage-screenshot-chrome-2025-2`. Target rewritten: seo_title "Mastering Webpage Screenshot Chrome 2025" (38) → **"Webpage Screenshot Chrome: Full-Page Capture Guide 2026" (55)**; meta 145 → **157** ("Capture any webpage in Chrome in 2026: built-in tools, full-page extensions, and annotation — how to pick the right method and get clean captures every time."). | ✅ APPLIED to the live target |
| 10 | `the-best-security-chrome-extensions-free-to-install-in-2025-privacy-benefits-for-daily-use` (38 imp, pos 7.8) | Legacy URL, already 301 → `enhance-your-online-security-with-the-best-chrome-privacy-extensions`. Target rewritten: seo_title "Chrome Privacy Extensions Worth Your Time" (39) → **"Best Chrome Privacy Extensions: Build Your 2026 Stack" (53)**; meta 143 → **158** ("A buyer's checklist for the best Chrome privacy extensions: vet permissions, block trackers, and build a layered Chrome privacy stack for safer 2026 browsing."). | ✅ APPLIED to the live target |

Checked, no rewrite needed (rendered fields already in range): clean Ghostery
slug (57 / 138), `best-free-popup-blocker-for-chrome-2026` (53 / 151),
`adblock-chrome-android-complete-guide-2026` (meta 153). Its problem is position
(11.2 / 6.0 / 62.7), not copy.

Files changed by the rewrites on this branch (7): `articles-index.json`
(synced descriptions/metas/excerpt for rows 1, 5, 6),
`how-to-fix-chrome-high-memory-usage-the-ultimate-2026-speed-up-guide.md`,
`how-to-speed-up-a-slow-chrome-browser.md`,
`pro-productivity-chrome-extensions-the-2025-toolkit.md`,
`best-memory-saver-extension-for-chrome-4.md` (seo_title 60 → 56, parens removed;
meta 136 → 150 — a 6-click earner, row-adjacent fix),
`webpage-screenshot-chrome-2025-2.md`,
`enhance-your-online-security-with-the-best-chrome-privacy-extensions.md`.
YAML parses; index JSON parses; index kept two-space indent, no trailing newline.

## 8. Junk URLs flagged for a later cleanup round (do not touch now)

339 junk URLs with impressions totalling **12,944 (52% of all impressions)** —
mostly already 301-handled. Top offenders:

| Junk URL | Imp | Pos | Status |
|---|---|---|---|
| `pop-up-blocker-for-chrome-partial` | 2,238 | 37.0 | Live article — handled in cluster B (§4) |
| `music-how-to-use-an-extension-chrome-youtube-mp3-downloader-comparison-of-top-downloaders` | 1,035 | 41.2 | 3 clicks; live or redirect — check in cleanup round |
| `how-to-get-dark-mode-on-youtube-desktop-2` | 502 | — | Already 301 → `youtube-dark-mode-desktop-2026-turn-it-on-in-30-seconds` |
| `is-ghostery-safe-to-use-a-professional-2026-review-mmb7srbz193` | 490 | 11.2 | Already 301 → clean Ghostery slug (§7 row 4) |
| `adblock-for-android-chrome-partial` | 74 | — | Check in cleanup round |
| `chrome-how-to-find-the-best-extension-to-chrome-for-your-needs-professional-tool-overview` | — | — | `-professional-tool-overview` suffix; redirect status not verified |
| `stop-trackers-on-chrome-without-slowing-down-professional-tool-overview` | — | — | Same suffix; redirect status not verified |
| `unlock-secure-browsing-how-to-add-a-vpn-extension-to-chrome-professional-tool-overview` | — | — | Same suffix; redirect status not verified |
| `your-browser-how-to-install-an-extension-to-chrome-browser-professional-tool-overview` | — | — | Same suffix; redirect status not verified |

## 9. Open questions (need a decision before / during the merge PR)

1. **Index excerpt source (pro-productivity):** the frontmatter `excerpt` is empty
   (`>-`) yet the index excerpt said 2025 — the index excerpt was synced to 2026
   in the index only. Where does the index excerpt come from (Supabase?)? If
   something regenerates the index, the sync may be overwritten.
2. **Cluster C voice:** the survivor's 6,432 words stay in third-person research
   voice ("This guide compares…"); only the new Top-5 section (~700 words) is
   first-person. Needs a full first-person pass before replacing, or an explicit
   accept of mixed voice.
3. **Cluster C FAQ count:** the draft keeps the survivor's **10** questions
   (reformatted to `###`) vs the house 5–6. Trim or keep?
4. **Cluster B retitle:** draft says "8 Compared" (table has 8 options); the live
   survivor says "6 Compared". Confirmed consistent in the draft — just noting
   the title changes on replacement.
5. **Cluster A cuts:** the survivor's decision table + Related Guides list, the
   complete guide's compare matrix, and the RAM guide's factors table were cut to
   hit the word target. Reviewer to confirm nothing essential was lost.
6. **Screenshot + enhance articles:** `title` (H1) and `excerpt` still say 2025
   while `seo_title` now says 2026 (only the rendered SERP fields were changed).
   Refresh the H1/excerpt year on the next content pass for those two articles.
7. **Description vs meta_description:** the three drafts carry the corrected
   strings in **both** fields. If the intent was to correct only
   `meta_description` and keep the brief's original `description` strings, that
   is a one-line change per draft file.

## 10. Merge-PR checklist (later — parent + user)

1. Reviewer approves the 3 drafts (resolve open questions 2–5 in §9).
2. Replace each survivor file's body with its draft (drafts already carry the
   survivor's slug/id/featured_image); delete the `MERGED-DRAFT-*.md` files.
3. Add `vercel.json` 301s: 3× cluster A non-survivors → survivor A; 2× cluster B
   non-survivors → survivor B; 1× dead 10-essential URL → security roundup (§6);
   re-point `-mll9bs7lmue` → survivor A (§2 trap).
4. Delete in the PR (never before): 3 cluster-A files, 2 cluster-B files,
   1 cluster-C orphan file. Do **not** set `canonicalPath` on deleted slugs.
5. Verify: build passes; sitemap/index no longer list deleted slugs; curl the
   deleted URLs and confirm 308 → survivor; curl the survivors and confirm 200.
6. Open the PR for the user's Merge tap (branch → PR → his tap; nothing merges
   without him). No GitHub token was used in this prep task.
