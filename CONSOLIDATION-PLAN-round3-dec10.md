# ExtensionTo — Internal Links Round 3 (Dec 10, 2026)

Branch: `internal-links-round3-dec10` (from `origin/main` @ `f29922e60`, the PR #577 merge).
PREP ONLY — local branch, no push, no PR yet. Parent arranges token + PR; user merges with his tap.

Goal: fix the orphan articles the Dec 9 audit (§5) identified — live articles with zero
inbound internal links, so no link equity flows to them. Every orphan gets 2 inbound links
from topically related live donors, using the repo's existing "Related Guides on ExtensionTo" format.

## 0. Orphan recount (audit said 178 — recomputed 171)

The count was recomputed from the repo itself (all inline `[text](/blog/<slug>)` links,
plain + `"title"`-attribute + absolute `extensionto.com` forms, from live-article bodies only,
self-links excluded). Result: **171 orphans**, stable at both the audit base (`425c8a1cb`) and
current `origin/main` — no refresh commit changed it.

- The audit's 178 overcounts by 7: those 7 articles receive their only inbound link via a
  `"title"`-attribute link (`[text](/blog/<slug> "…")`), which the audit's link pattern missed.
  The links render normally, so the 7 are **not** true orphans:
  `chrome-screen-capture-guide`, `a-chrome-extension-marketers-will-actually-use`,
  `seo-meta-in-1-click-review-streamlining-your-optimization-process`, `top-chrome-devtools-tips-for-mobile`,
  `best-chrome-extension-download-files`, `is-ghostery-safe-to-use-a-professional-2026-review`,
  `facebook-fast-delete-all-messages-extension-13`.
- A further 7 slugs get inbound **only** from non-live (draft/deleted) article files and are
  correctly counted as orphans — Google never sees the draft files.
  (`cookie-consent-blocker-chrome`, `picture-in-picture-chrome-guide`, `best-ad-block-chrome-extension`,
  `best-chrome-extensions-google-meet`, `unlock-the-power-of-responsive-design`,
  `boosting-your-browsing-experience`, `best-quick-screenshot-chrome-tools-3`.)

Orphans by category: Productivity & Tools 64, Chrome Extensions 40, Security & Privacy 9,
Performance & Memory 8, Screenshots & Screen Capture 8, Media & Downloads 7, AI Tools 6,
Redirect & Navigation 5, Browser Tools 5, Social Media Tools 4, plus 11 more categories with 1–2 each.

## 1. Method

- **Donor scoring** per orphan: same category +4; shared title words +1 each (max 4); shared
  tags/keywords +3 each (max 6); Search Console impressions bonus (+2 if ≥100, +1 if ≥10);
  existing "Related Guides" section +0.5; already-connected donor +0.5. Orphans are never used
  as donors. Donors already linking to the orphan are excluded. Max **4 new links per donor**.
- **Insertion format** (matches the repo convention): `- [Orphan Title](/blog/<orphan-slug>)`.
  Appended to the donor's existing `### Related Guides on ExtensionTo` list where one exists
  (39 insertions); otherwise a new `### Related Guides on ExtensionTo` section is created
  (303 insertions), placed before `### Sources`/`### References` (14), before the final
  `### Get … Now` CTA (57), or at the end of the body (232).
- **No links were added FROM orphans outward** — orphans receive inbound links only; no orphan
  file was edited. No frontmatter, index, sitemap, `vercel.json`, or redirect was touched.
  `bun run sync-articles` was never run.
- **Donor quality:** 322 of 342 picks share title words or tags/keywords with the orphan; the
  other 20 are same-category hub links (mostly the broad "Chrome Extensions" category).
  118 of 213 donors have Search Console impressions (4,306 combined).

## 2. Orphan → donors (171 orphans, 342 links)

Each orphan lists its 2 donors. All donors are live index articles.

- `3cx-voip-chrome-extension` → `unlocking-efficiency-the-best-spreadsheets-software-for-small-business`, `automating-business-reports-with-formula-builder`
- `a-free-color-picker-extension-for-chrome` → `best-color-picker-chrome-extension`, `extension-chrome-color-2`
- `ai-agent-browser-extensions-2026` → `gemini-in-chrome-2026-complete-guide`, `why-your-browser-keeps-redirecting-and-how-to-fix-it-cybersecurity-safe-browsing-privacy-anti-adware-9`
- `ai-cover-letter-writer-chrome-extension` → `article-14-ai-outreach-email-writer`, `article-16-ai-lesson-plan-generator`
- `ai-product-description-writer-chrome-extension` → `article-14-ai-outreach-email-writer`, `ai-social-media-captions-chrome-extension`
- `ai-research-assistant-chrome-extensions` → `blackbox-ai-chrome-extension-guide`, `ai-summary-chrome-extensions`
- `alternatives-to-the-chrome-web-store` → `unlocking-the-power-of-google-tag-assistant-extension`, `article2-bitwarden-setup-guide`
- `analyze-any-website-right-from-chrome` → `how-to-fix-chrome-high-memory-usage-the-ultimate-2026-speed-up-guide`, `stop-chrome-from-freezing-on-low-end-pcs-7`
- `article-1-ai-youtube-comment-generator` → `article-7-ai-headline-generator`, `article-16-ai-lesson-plan-generator`
- `article-10-ai-form-filler` → `article-3-ai-code-explanation`, `article-14-ai-outreach-email-writer`
- `article-15-chatgpt-reddit-posts` → `article-9-chatgpt-etsy-listings`, `article-13-chatgpt-google-docs`
- `article-17-chatgpt-slack-integration` → `article-9-chatgpt-etsy-listings`, `article-13-chatgpt-google-docs`
- `article-18-ai-competitor-analysis` → `article-3-ai-code-explanation`, `best-spreadsheet-tools-for-small-business-owners-5`
- `article-2-chatgpt-amazon-reviews` → `article-9-chatgpt-etsy-listings`, `article-13-chatgpt-google-docs`
- `article-4-chatgpt-twitter-replies` → `social-media-chrome-extensions-guide-the-2025-toolkit-you-actually-need`, `a-chrome-extension-for-power-twitter-users`
- `article5-dashlane-features` → `article2-bitwarden-setup-guide`, `article7-nordpass-review`
- `article6-keeper-review` → `why-you-should-avoid-cloud-based-password-managers-2`, `article1-best-free-password-manager`
- `article8-protonpass-review` → `why-you-should-avoid-cloud-based-password-managers-2`, `best-chrome-privacy-extensions-2026-complete-guide`
- `article9-roboform-review` → `article7-nordpass-review`, `article2-bitwarden-setup-guide`
- `auto-currency-converter-chrome-extensions` → `youtube-premium-vs-mp3-converter-2026`, `auto-tab-discarder-vs-the-great-suspender`
- `best-ad-block-chrome-extension` → `adblock-plus-vs-ublock-origin-2026`, `pro-browsing-chrome-extensions-the-ultimate-workflow-upgrade-for-power-users`
- `best-ai-meeting-notes-extensions-chrome-2026` → `best-chrome-extensions-for-meeting-notes`, `best-chrome-extensions-for-note-taking`
- `best-annotated-screenshot-chrome-5` → `quick-screenshot-capture-extension`, `screenshot-tools-chrome-comparison`
- `best-authenticator-extensions-chrome-2026` → `creating-strong-unhackable-passwords-for-beginners-a-comprehensive-guide`, `avast-online-security-chrome`
- `best-bookmark-manager-extensions-chrome-2026` → `best-session-manager-extensions-chrome-2026`, `session-manager-chrome`
- `best-calendar-extensions-chrome-2026` → `clickclean-google-chrome-review`, `adblock-plus-vs-ublock-origin-2026`
- `best-chatgpt-extension-tools-for-chrome` → `article-11-chatgpt-prompt-templates`, `article-9-chatgpt-etsy-listings`
- `best-chrome-extensions-for-freelancers` → `pro-productivity-chrome-extensions-the-2025-toolkit`, `productivity-tools-worth-adding-to-chrome`
- `best-chrome-extensions-for-language-translation` → `how-to-translate-web-pages-automatically-in-chrome`, `the-power-of-extension-chrome-google-translate`
- `best-chrome-extensions-for-pcs-with-4gb-ram` → `how-to-fix-chrome-high-memory-usage-the-ultimate-2026-speed-up-guide`, `save-pc-resources-with-chrome-tab-suspension`
- `best-chrome-extensions-for-social-media-managers` → `social-media-chrome-extensions-guide-the-2025-toolkit-you-actually-need`, `a-chrome-extension-for-power-twitter-users`
- `best-chrome-extensions-google-meet` → `best-chrome-extensions-for-meeting-notes`, `best-ai-formula-generator-for-google-sheets-1`
- `best-clipboard-manager-extensions-chrome-2026` → `chrome-extension-clipboard-permission-guide`, `internet-download-manager-extension`
- `best-crypto-wallet-extensions-chrome-2026` → `contentsquare-extension-chrome`, `cookies-quick-manager-chrome`
- `best-dictionary-extensions-chrome-2026` → `best-chrome-extensions-for-accessibility-boost-your-browsing-experience`, `clickclean-google-chrome-review`
- `best-email-client-extensions-chrome-2026` → `mailtrack-gmail-chrome-guide`, `chrome-extensions-for-managing-multiple-gmail-accounts`
- `best-email-finder-extensions-chrome-2026` → `creating-financial-models-formula-builder-pro`, `alishark-chrome-extension`
- `best-email-tracker-extensions-gmail-2026` → `mailtrack-gmail-chrome-guide`, `chrome-extensions-for-managing-multiple-gmail-accounts`
- `best-free-chrome-extensions-the-2026-toolkit-you-actually-need` → `pro-productivity-chrome-extensions-the-2025-toolkit`, `the-only-free-productivity-chrome-extensions-you-actually-need`
- `best-google-meet-recorder-extensions-2026` → `best-chrome-extensions-for-meeting-notes`, `best-ai-formula-generator-for-google-sheets-1`
- `best-grammar-checker-extensions-chrome-2026` → `antidote-extension-chrome`, `pro-productivity-chrome-extensions-the-2025-toolkit`
- `best-history-manager-extensions-chrome-2026` → `cookies-quick-manager-chrome`, `creating-strong-unhackable-passwords-for-beginners-a-comprehensive-guide`
- `best-music-extensions-chrome-2026` → `audio-equalizer-chrome-extensions`, `best-youtube-to-mp3-chrome-extension-2026-top-5-free-safe-converters`
- `best-new-tab-dashboard-extensions-chrome-2026` → `pro-productivity-chrome-extensions-the-2025-toolkit`, `best-chrome-extensions-for-note-taking`
- `best-pdf-editor-extensions-chrome-2026` → `best-cookie-manager-extensions-chrome-2026`, `web-highlighter-annotation-extensions-research`
- `best-price-tracker-extensions-chrome-2026` → `mailtrack-gmail-chrome-guide`, `best-chrome-extensions-for-privacy-2026`
- `best-proxy-extensions-chrome-2026` → `cookies-quick-manager-chrome`, `creating-strong-unhackable-passwords-for-beginners-a-comprehensive-guide`
- `best-quick-screenshot-chrome-tools-3` → `fast-screenshot-extension-alternatives-1`, `best-screenshot-tools-for-chrome-2`
- `best-read-it-later-extensions-chrome-2026` → `chrome-extension-reading-list-workflow-guide`, `chrome-extensions-for-reading-pdfs-online`
- `best-reverse-image-search-extensions-chrome-2026` → `best-cookie-manager-extensions-chrome-2026`, `clickclean-google-chrome-review`
- `best-screenshot-extension-for-developers-and-designers-3` → `quick-screenshot-chrome-in-2025-7`, `fast-screenshot-extension-tutorial-5`
- `best-social-media-scheduler-extensions-chrome-2026` → `instagram-downloader-chrome`, `creating-financial-models-formula-builder-pro`
- `best-text-to-speech-chrome-extensions-2026` → `tts-chrome-5`, `save-articles-read-later-offline-chrome-guide`
- `best-time-tracker-extensions-chrome-2026` → `chrome-extensions-for-time-zone-conversion`, `pomodoro-focus-timer-chrome-extensions`
- `best-translate-extensions-chrome-2026` → `the-power-of-extension-chrome-google-translate`, `clickclean-google-chrome-review`
- `best-website-screenshot-extension-vs-standalone-app-comparison` → `easy-screenshot-chrome-comparison-2`, `full-page-screenshot-chrome-comparison-7`
- `best-youtube-enhancer-extensions-chrome-2026` → `best-free-adblocker-youtube-chrome`, `creating-financial-models-formula-builder-pro`
- `betterttv-google-chrome-guide` → `agenda-hero-chrome-extension-guide`, `chrome-remote-desktop-extension-guide-2026`
- `block-video-ads-chrome-extension` → `best-free-adblocker-youtube-chrome`, `remove-overlays-chrome-extension`
- `boost-your-online-presence` → `social-media-chrome-extensions-guide-the-2025-toolkit-you-actually-need`, `best-social-media-extensions-for-chrome`
- `boosting-your-browsing-experience` → `best-free-popup-blocker-for-chrome-2026`, `why-light-popup-blocker-is-better-than-heavy-adblockers-6`
- `bugherd-extension-chrome-2` → `unlocking-the-power-of-google-tag-assistant-extension`, `extensions-to-chrome-mobile-13`
- `capture-screen-chrome-guide` → `chrome-screen-capture-guide`, `capture-scrolling-webpages-as-png-or-pdf`
- `chatgpt-bookmark-manager-chrome-extension` → `chatgpt-export-chat-chrome-extension`, `stop-wasting-time-typing-the-same-prompts`
- `chrome-autoscroll-reading-aids` → `zoom-magnifier-chrome-extensions`, `control-youtube-playback-speed-in-chrome`
- `chrome-command-palette-extensions` → `text-expander-chrome-extensions`, `the-2025-chrome-extension-power-guide-how-to-actually-level-up-your-browser`
- `chrome-est-tres-lent` → `boosting-browser-performance-minimal-extensions`, `chrome-ram-guide`
- `chrome-extension-background-error-console-guide` → `chrome-web-store-pending-review-guide`, `unlocking-productivity-the-best-chrome-extensions-for-web-developers`
- `chrome-extension-chrome-pages-access-guide` → `internet-download-manager-extension`, `chrome-extension-clipboard-permission-guide`
- `chrome-extension-content-security-policy-guide` → `free-work-chrome-extensions-guide`, `best-chrome-extensions-for-remote-work-2026`
- `chrome-extension-guest-mode-guide` → `free-work-chrome-extensions-guide`, `pro-essential-chrome-extensions-the-ultimate-guide`
- `chrome-extension-icon-missing-toolbar-guide` → `internet-download-manager-extension`, `chrome-ram-guide`
- `chrome-extension-offscreen-documents-guide` → `chrome-extension-clipboard-permission-guide`, `chrome-extensions-for-reading-pdfs-online`
- `chrome-extension-popup-not-opening-guide` → `internet-download-manager-extension`, `discover-the-best-popup-blocker-for-android`
- `chrome-extension-settings-lost-after-reinstall-guide` → `ublock-origin-best-settings-2026`, `chrome-tab-groups-save-restore-extension-guide`
- `chrome-extension-storage-limits-guide` → `how-to-sync-chrome-bookmarks-across-devices`, `creating-strong-unhackable-passwords-for-beginners-a-comprehensive-guide`
- `chrome-extension-sync-not-working-guide` → `chrome-extensions-for-managing-multiple-gmail-accounts`, `how-to-sync-chrome-bookmarks-across-devices`
- `chrome-extension-update-delayed-guide` → `cookies-quick-manager-chrome`, `chrome-web-store-pending-review-guide`
- `chrome-extension-user-scripts-api-guide` → `chrome-extension-clipboard-permission-guide`, `how-to-disable-adblocker-detection-scripts`
- `chrome-extension-version-check-guide` → `chrome-extensions-android-guide`, `chrome-web-store-guide`
- `chrome-extension-web-accessible-resources-guide` → `cors-chrome-guide`, `parental-controls-google-chrome-guide`
- `chrome-extensions-backup-and-restore-guide` → `chrome-tab-groups-save-restore-extension-guide`, `ublock-origin-best-settings-2026`
- `chrome-extensions-for-tracking-package-deliveries` → `best-chrome-extensions-for-note-taking`, `free-work-chrome-extensions-guide`
- `chrome-high-memory-usage-fix` → `chrome-ram-guide`, `fix-high-cpu-usage-chrome-2026-optimizing-your-browser`
- `chrome-logger-debugging-guide` → `extension-add-to-chrome-10`, `kiwi-browser-extensions-a-full-guide`
- `chrome-printing-guide` → `chromecast-plugin-chrome`, `chromecast-mac-guide`
- `chrome-web-store-extension-rejected-guide` → `chrome-web-store-pending-review-guide`, `chrome-web-store-guide`
- `chrome-web-store-firefox-extensions-guide` → `safari-extensions-guide-2026`, `best-browser-for-low-end-pc-2026`
- `chromecast-extension-google-chrome` → `chromecast-plugin-chrome`, `chromecast-mac-guide`
- `chrometana-extension-review` → `best-ai-formula-generator-for-google-sheets-1`, `how-to-enable-dark-mode-on-google-search`
- `color-picker-chrome-extensions` → `best-color-picker-chrome-extension`, `colorzilla-chrome-color-picker`
- `comparing-the-top-browser-extensions-out-there` → `kiwi-browser-extensions-a-full-guide`, `lemur-browser-vs-kiwi-browser`
- `cookie-consent-blocker-chrome` → `stop-trackers-on-chrome-without-slowing-down`, `poper-blocker-vs-adblock-plus-2026`
- `cookie-manager-chrome-extension` → `article1-best-free-password-manager`, `article3-bitwarden-vs-1password`
- `cypress-extension-chrome-1` → `cypress-plugin-chrome-2`, `a-game-changer-for-efficient-browsing`
- `desktop-instagram-chrome-7` → `instagram-story-downloader-chrome`, `download-from-instagram-extension-11`
- `discover-the-best-chrome-extensions-under-1mb` → `best-spreadsheet-tools-for-small-business-owners-5`, `discover-the-power-of-minimalism`
- `discover-the-best-file-downloader-extension-chrome` → `the-best-chrome-plugins-for-downloading-media`, `best-youtube-downloader-chrome-extension-2026`
- `discover-the-best-privacy-extension-chrome` → `a-chrome-extension-built-for-your-privacy`, `chrome-privacy-extensions-worth-adding-today`
- `discover-the-best-screen-recorder-for-developers` → `easy-screenshot-chrome-alternatives`, `screen-grab-chrome-2025-1`
- `download-chrome-extension-opera-10` → `the-best-chrome-plugins-for-downloading-media`, `getting-extensions-to-work-on-lemur-browser`
- `download-high-quality-mp3-chrome` → `downloading-high-quality-youtube-video`, `download-video-from-any-site-chrome-extension`
- `eagleget-extension-chrome-8` → `downloads`, `the-best-chrome-plugins-for-downloading-media`
- `easy-screenshot-chrome-guide` → `easy-screenshot-chrome-tutorial`, `easy-screenshot-chrome-alternatives`
- `easy-screenshot-chrome-tools-9` → `easy-screenshot-chrome-alternatives`, `fast-screenshot-extension-alternatives-1`
- `everliker-chrome-extension` → `contentsquare-extension-chrome`, `chrome-web-store-pending-review-guide`
- `extension-android-google-chrome` → `how-to-enable-extensions-in-chrome-android`, `how-to-install-chrome-extensions-on-android-2026`
- `extension-chrome-cast-1` → `unlocking-the-power-of-google-tag-assistant-extension`, `extensions-to-chrome-mobile-13`
- `extension-chrome-chatgpt` → `how-to-fix-chrome-high-memory-usage-the-ultimate-2026-speed-up-guide`, `chatgpt-extension-chrome-guide`
- `extension-chrome-colorzilla-3` → `extension-chrome-color-2`, `colorzilla-chrome-color-picker`
- `extension-chrome-cookie-editor-4` → `best-cookie-manager-extensions-chrome-2026`, `privacy-badger-chrome`
- `extension-chrome-cors` → `chrome-extension-permissions-guide`, `chrome-manifest-v3-migration-guide-what-users-need-to-know`
- `extension-chrome-google-tag-manager-11` → `unlocking-the-power-of-google-tag-assistant-extension`, `article2-bitwarden-setup-guide`
- `extension-chrome-mobile-6` → `unlocking-the-power-of-react-devtools-for-chrome-mobile`, `extensions-to-chrome-mobile-13`
- `extension-chrome-wapi-17` → `extension-add-to-chrome-10`, `extensions-to-chrome-mobile-13`
- `extension-get-chrome-3` → `how-to-install-chrome-extensions-a-complete-step-by-step-tutorial`, `tampermonkey-chrome-userscripts-guide`
- `extension-idm-to-chrome-12` → `lemur-browser-vs-kiwi-browser`, `extension-chrome-rafraichissement-automatique-15`
- `extension-regle-chrome-9` → `how-to-fix-formula-errors-in-excel-2026-6`, `lemur-browser-vs-kiwi-browser`
- `extension-to-chrome-android-9` → `how-to-install-chrome-extensions-on-android-2026`, `how-to-use-chrome-extensions-on-mobile`
- `extension-to-chrome-browser-10` → `kiwi-browser-extensions-a-full-guide`, `how-to-install-chrome-extensions-a-complete-step-by-step-tutorial`
- `extension-trello-chrome-11` → `productivity-tools-worth-adding-to-chrome`, `unlocking-productivity-the-best-chrome-extensions-for-web-developers`
- `facebook-pixel-tracking-extensions` → `facebook-pixel-helper-winner`, `unlock-the-power-of-facebook-pixel-with-the-extension-chrome-facebook-pixel-helper`
- `fast-screenshot-extension-2025-9` → `best-screenshot-editor-chrome-6`, `fast-screenshot-extension-alternatives-1`
- `finding-a-download-youtube-audio-chrome-extension-free` → `save-youtube-audio-chrome-extension`, `best-youtube-downloader-chrome-extension-2026`
- `fix-chrome-out-of-memory-errors` → `how-to-fix-chrome-high-memory-usage-the-ultimate-2026-speed-up-guide`, `protab-suspender-vs-google-memory-saver-2026-which-saves-more-ram`
- `gemini-vs-chatgpt-vs-claude-chrome-ai-assistants-2026` → `best-ai-chrome-extensions-2026`, `chatgpt-for-google-sheets-extensions-2026`
- `hidden-chrome-extensions-you-should-try` → `extension-add-to-chrome-10`, `kiwi-browser-extensions-a-full-guide`
- `how-to-fix-chrome-memory-2026` → `firefox-vs-chrome-memory-usage-2026`, `how-to-fix-chrome-high-memory-usage-on-windows-11`
- `how-to-manage-multiple-logins-securely-4` → `privacy-badger-chrome`, `privacy-badger-chrome-partial`
- `how-to-protect-your-accounts-from-identity-theft-7` → `prevent-websites-from-opening-new-tabs-automatically-2`, `protecting-your-browser-from-url-hijacking-4`
- `how-to-run-chrome-extensions-on-brave-android` → `how-to-install-chrome-extensions-on-android-2026`, `unlocking-the-power-of-extension-brave-mobile`
- `how-to-speed-up-a-slow-chrome-browser` → `speed-up-slow-chrome-in-2026-10-fixes-that-actually-work`, `chrome-extensions-that-slow-down-your-browser-real-tests`
- `how-to-stop-automatic-url-redirects-in-chrome` → `stop-annoying-redirects-on-movie-streaming-sites-a-comprehensive-guide`, `stop-trackers-chrome-protect-your-online-privacy-with-effective-solutions-mm3scn1bz3l`
- `java-plugins-chrome-compatibility-guide` → `zoom-chrome-extension-guide`, `unlocking-the-power-of-kiwi-browser-developer-mode`
- `leechblock-vs-stayfocusd-vs-blocksite-2026` → `best-focus-productivity-extensions-chrome-2026`, `adblock-chrome-android-complete-guide-2026`
- `loop-youtube-videos-with-this-chrome-extension` → `save-youtube-audio-chrome-extension`, `best-youtube-downloader-chrome-extension-2026`
- `maximizing-laptop-battery-life-chrome-battery-saver-extension` → `chrome-ram-guide`, `best-ram-saving-extensions-2026`
- `mes-extensions-chrome-5` → `https-sci-hub-se-chrome-extension-16`, `unlocking-the-power-of-kiwi-browser-developer-mode`
- `meta-pixel-extensions-built-for-shopify-stores` → `how-to-use-meta-pixel-helper-for-conversion-tracking`, `facebook-pixel-helper-vs-meta-pixel-helper-the-2026-guide`
- `mouse-gestures-chrome-extensions` → `history-search-chrome-extensions`, `session-isolation-multiple-accounts`
- `mute-noisy-tabs-chrome` → `prevent-websites-from-opening-new-tabs-automatically-2`, `stop-chrome-from-freezing-with-many-tabs`
- `pdf-tools-chrome-extensions` → `session-isolation-multiple-accounts`, `chrome-extensions-for-reading-pdfs-online`
- `picture-in-picture-chrome-guide` → `best-youtube-downloader-chrome-extension-2026`, `choosing-a-youtube-video-downloader-for-pc-chrome`
- `pro-chrome-extension-reviews` → `chrome-screenshot-alternatives`, `free-work-chrome-extensions-guide`
- `quick-screenshot-chrome-alternative-4` → `fast-screenshot-extension-review`, `quick-screenshot-chrome-guide-2`
- `raindrop-vs-notion-vs-obsidian-web-clipper-2026` → `save-articles-read-later-offline-chrome-guide`, `chrome-extension-reading-list-workflow-guide`
- `reddit-power-user-chrome-extensions` → `chatgpt-conversation-search-extension-2026`, `enhance-your-online-experience`
- `remove-chrome-extension-installed-by-enterprise-policy` → `pro-security-chrome-extensions-guide`, `how-to-remove-chrome-extensions-cleaning-up-your-browser`
- `saving-web-designs-as-images-in-one-click-5` → `seo-meta-in-1-click-review-streamlining-your-optimization-process`, `article-7-ai-headline-generator`
- `screen-recorder-chrome-extensions` → `session-isolation-multiple-accounts`, `best-screen-recorder-extensions-chrome-2026`
- `screenshot-ocr-text-extractor-extensions` → `screenshot-tool-chrome-guide-1`, `best-chrome-screenshot-extensions-2026-complete-guide`
- `securakey-pro-the-safest-way-to-store-banking-passwords-5` → `how-to-store-passwords-safely-in-your-browser`, `chrome-passkeys-passwordless-guide-2026`
- `streamlining-your-linkedin-experience` → `chrome-extensions-that-make-linkedin-better`, `supercharge-your-workflow-the-ultimate-productivity-chrome-extensions-guide`
- `supercharge-your-downloads-the-best-chrome-extension-for-downloading-files-faster-mmdupgtaf5i` → `essential-chrome-extensions-for-ad-free-browsing-user-experience-speed-productivity-clean-web-9`, `stop-trackers-chrome-protect-your-online-privacy-with-effective-solutions-mm3scn1bz3l`
- `tab-counter-stats-chrome-extensions` → `batch-open-tabs-scheduled-chrome`, `optimize-your-browser-the-best-ways-to-reduce-ram-usage-with-chrome-extensions-mmtizxw3nao`
- `tag-assistant-legacy-vs-companion-2026` → `best-chrome-extension-download-files`, `the-best-free-download-manager-for-chrome`
- `test-your-website-speed-directly-in-chrome` → `video-speed-controller-chrome-extensions`, `unlocking-website-optimization-with-siteimprove-chrome-a-comprehensive-guide`
- `the-best-chrome-extension-for-android-tablet` → `how-to-use-chrome-extensions-on-mobile`, `how-to-enable-extensions-in-chrome-android`
- `the-best-security-chrome-extensions-free-to-install-in-2025` → `privacy-badger-chrome`, `10-best-chrome-security-extensions-2026-protect-your-browser-today`
- `understanding-the-extension-notion` → `extension-add-to-chrome-10`, `unlocking-the-power-of-extension-brave-mobile`
- `unlock-the-power-of-css-css-viewer-extension-for-chrome` → `unlocking-the-power-of-extension-brave-mobile`, `unlocking-the-power-of-inspect-element-chrome-extension-tools`
- `unlock-the-power-of-json-json-formatter-chrome-extension` → `unlocking-the-power-of-chrome-extensions-extension-chrome-json`, `chrome-extensions-incognito-guide`
- `unlock-the-power-of-responsive-design` → `unlocking-the-power-of-extension-brave-mobile`, `how-to-use-chrome-extensions-on-mobile`
- `unlock-the-power-of-web-scraping-web-scraper-extension-for-chrome` → `article-3-ai-code-explanation`, `how-to-install-chrome-extensions-for-free-without-wrecking-your-browser`
- `unlocking-data-visualization-the-power-of-tableau-chrome-extension` → `google-trad-plugin-15`, `the-power-of-sci-hub-extension`
- `unlocking-the-power-of-extension-bsr-amazon-boosting-sales` → `unlocking-the-power-of-amazon-sales-bsr-amazon-extension`, `alidropship-extension-full-guide`
- `using-dark-mode-on-quora-for-better-focus-4` → `how-to-enable-dark-mode-on-google-search`, `best-dark-mode-extension-for-facebook-2026-1`
- `vpn-article8-hotspot-shield-review` → `the-ultimate-chrome-extension-reviews-guide-how-to-find-the-best-browser-tools`, `article7-nordpass-review`
- `vpn-article9-tunnelbear-review` → `vpn-article10-windscribe-review`, `best-chrome-privacy-extensions-2026-complete-guide`
- `watch-party-chrome-extensions` → `audio-equalizer-chrome-extensions`, `stop-trackers-on-chrome-without-slowing-down`
- `whatsapp-web-enhancer-extensions` → `momentum-chrome-extension-guide`, `chrome-extension-keyboard-shortcuts-not-working-fix`

## 3. Files changed

- **213 donor `.md` files** under `public/content/articles/` (body-only insertions).
- `git diff --stat`: 213 files changed, 925 insertions, 5 deletions (the 5 deletions are single
  blank lines normalized where a new section was inserted before Sources/CTA — no content removed).
- No other files changed. The 5 pre-existing modified `featured.avif` files, the untracked
  `media-generation-*.json` files, and the untracked bookmark `featured.jpg` were not touched
  and are NOT part of this branch's commit.

## Verification (all passed locally)

- `bun run build` passed (862 article pages prerendered; sitemap regenerated, 941 URLs).
- Inbound recount after edits: **0 orphans remain** across all 862 live articles; every targeted
  orphan now has exactly 2 inbound links (minimum inbound among targeted: 2).
- All 342 expected bullets verified present in donor bodies (0 missing).
- No new link points at a `vercel.json` redirect source (0) or a `merged-articles.json` deleted
  slug (0). All 342 targets are live index slugs.
- No donor file was edited twice in a conflicting way; no frontmatter changed (spot-checked diffs).

## Deliberately left out

- **Duplicate host `chrome-extension-booster.vercel.app` (audit §2):** cannot be fixed from the repo —
  needs a Vercel project setting (redirect to primary domain) by whoever holds the Vercel project.
- **The 339 junk URLs (audit §1 / Dec 9 plan):** separate cleanup round, not ordered yet.
- **The 114 zero-outbound articles (audit §5):** adding "Related guides" blocks to them is a
  separate content pass; this round only adds *inbound* links to orphans.
- **80 refs to the legacy slug `pop-up-blocker-for-chrome-partial` in live files** (audit said 32;
  recount finds 80, mostly the repeated `[automatically](… "Stop Video Popups…")` inline link).
  They 308-redirect to the live survivor `best-free-popup-blocker-for-chrome-2026`; re-pointing
  them would strengthen the survivor, but it is a separate cleanup, not an orphan fix.
- **Screenshot / enhance-privacy H1s saying 2025 (audit §6e), hreflang link tags (audit §6d),
  `/blog` listing prerender (audit §5):** out of scope for this round.
- **Resumed publishing (0 articles in Dec):** content pipeline, not this branch.

## What still needs doing (not in this branch)

1. Push + PR (needs a fresh bankacem token file) → user Merge tap → verify live (spot-check that
   orphan pages now show inbound links in prerendered HTML and that no donor page broke).
2. Vercel host redirect for `chrome-extension-booster.vercel.app` → `extensionto.com`.
3. Search Console: fresh Performance export in ~2 weeks to confirm the tail moves (any orphan
   gaining impressions); re-run the orphan recount after the next refresh commits.
