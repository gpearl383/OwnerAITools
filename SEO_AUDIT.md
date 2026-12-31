# OwnerAI technical SEO audit

**Site:** https://owneraitools.com  
**Audit date:** 2026-12-30  
**Scope:** owneraitools.com only  
**Repo:** `gpearl383/OwnerAITools`  
**Production deploy:** not performed

Search Console figures supplied in the brief, preceding 90 days: 89 impressions, 8 clicks, average position 5.6. Those figures were not re-pulled from Search Console in this audit because authenticated access was not available.

## Executive summary

owneraitools.com is a static HTML/CSS/JS site on Vercel. The preferred host is already `https://owneraitools.com`: HTTPS apex returns 200, www and HTTP redirect there, and commercial pages already have unique titles, descriptions, canonicals, Open Graph tags, and one H1.

The urgent production issues are operational rather than visual:

1. Google Search Console verification currently 404s.
2. Live marketing HTML matches `origin/dev` home-services copy, while live GA4 `consent.js` matches `origin/main`. `origin/main` homepage copy is a different phone-first rebrand. Merging `main` without review would change live positioning.
3. `generate_lead` currently fires on chat-button click and homepage form submit, before `/api/chat` succeeds.
4. `/blog` and `/llms.txt` 404. `owneraitools.vercel.app` serves duplicate 200 HTML.

This remediation keeps live design, branding, home-services copy, quote-led pricing, demo, SMS, booking, ROI, chat, dashboard, and billing unchanged. It restores verification, tightens conversion tracking, adds missing structured data and crawl paths, and documents routing changes that still need review.

Lab Lighthouse on the live mobile homepage, 2026-12-30: Performance 90, Accessibility 96, Best Practices 100, SEO 100. LCP 3.5s, CLS 0.043, TBT 10ms. Field Core Web Vitals were not available; the PageSpeed Insights API returned quota exhaustion.

## Stack

- Static HTML pages, shared `assets/site.css`, `assets/site.js`, `assets/chat.js`, `assets/consent.js`
- No `package.json` or build step
- Vercel: `cleanUrls: true`, `trailingSlash: false`
- Local preview: `node scripts/dev-server.mjs` on port 8090
- Lead capture: `POST /api/chat`
- GA4: `G-EY7QE8XTFS` with Consent Mode v2

## Preferred hostname

Use `https://owneraitools.com` with no trailing slash.

| Request | Live result |
|---|---|
| `https://owneraitools.com/` | 200 |
| `https://www.owneraitools.com/` | 308 to apex |
| `http://owneraitools.com/` | 308 to HTTPS apex |
| `http://www.owneraitools.com/` | two hops: HTTPS www, then apex |
| `/features.html` and `/features/` | 308 to `/features` |
| `/pricing` | 308 to `/offering` |

## Findings

### Critical

**Search Console HTML verification 404s.**  
`https://owneraitools.com/googlea8434566ec92998f.html` 308s to `/googlea8434566ec92998f`, which 404s. The token file exists on `origin/main` and is missing from the live/`dev` marketing tree. `cleanUrls` makes a raw `.html` file insufficient unless middleware serves both paths.

**Production branch drift.**  
Live titles and H1s match `origin/dev` (“AI Receptionist for Home Service Businesses”). Live `consent.js` matches `origin/main` (GA4 ID plus localhost/preview gating). `origin/main` homepage title is “AI Receptionist for Businesses That Book by Phone”. The README says production deploys from `main`, but the live marketing HTML does not currently match `main`. Any production merge needs an explicit branch decision from Geoffrey.

**Lead conversions can fire without a successful lead.**  
Live `consent.js` sends `generate_lead` when the chat callback button is clicked with name and phone, and when `#fallbackForm` is submitted. The homepage form can fail after that event. Chat currently ignores the API response for both UX and tracking.

### High

**`owneraitools.vercel.app` is a duplicate 200 host.**  
It serves the marketing homepage with a canonical to the apex, and no `X-Robots-Tag`. Canonicals help, but a host redirect is cleaner. That redirect is in this branch and must not go to production without review.

**`/blog` 404s.**  
The three articles return 200 and are linked from the homepage Insights section. There is no crawlable index, and inner pages do not link to Insights except through the homepage.

**Calculator tracking is wired to a missing ID.**  
Live offering uses `#roi-calls` and `#roi-value`. Tracking listened for `#mcc`.

**Dashboard and billing rely on meta robots only.**  
Both pages include `noindex, nofollow`. Live responses do not send `X-Robots-Tag`. `robots.txt` already disallows both paths.

### Medium

- Features and offering had no JSON-LD.
- Legal pages lacked Open Graph tags.
- Blog articles lacked Twitter tags and publisher `@id`.
- Sitemap lastmod values were July 2026; commercial pages last changed 2026-08-05, blogs/legal 2026-07-26.
- `/llms.txt` 404s.
- Unknown URLs correctly 404, but the body is Vercel plain text.
- `robots.txt` did not disallow `/api/`.
- `/FEATURES` 404s because paths are case-sensitive.

### Low / already healthy

- Unique titles, descriptions, canonicals, and H1s on commercial pages.
- FAQ JSON-LD matches the ten visible questions.
- Industries CollectionPage JSON-LD was already present.
- HTTPS, HSTS, CSP, and security headers are present.
- 404 status for unknown URLs is genuine, not a soft 404 homepage.
- GA4 is already gated off localhost and preview hosts.
- Consent Mode v2 defaults are denied until Accept.

## Page inventory

See `SEO_PAGE_INVENTORY.csv`.

Priority commercial URLs from the brief:

- `/features`
- `/industries`
- `/offering`
- `/faq`
- `/blog/what-a-missed-call-costs`
- `/blog/answering-service-vs-ai-receptionist`
- `/blog/stop-losing-patients-to-voicemail`

## What was implemented

See `SEO_REMEDIATION_LOG.md`. Visible marketing copy, pricing, and product flows were left in place. Footer Insights now points to the new `/blog` index, which reuses existing article titles and homepage excerpts.

## Industry landing page strategy

Do not publish new industry URLs until Geoffrey approves.

Current `/industries` is one CollectionPage covering home-service trades. Live homepage copy leads with plumbing, HVAC, and electrical. Separate URLs can help only if each page has unique proof, FAQs, and internal links. Thin duplicates of `/industries` would compete with the current page.

Recommended sequence, after approval:

1. Keep `/industries` as the hub.
2. Draft unique pages only for trades already named on the live site, starting with plumbing, HVAC, and electrical.
3. Reuse existing claims only: 24/7 answering, under 2 seconds, English and Spanish, keep existing number, quote-led packages.
4. Do not invent prices, reviews, rankings, or employment titles.
5. Add each approved URL to the sitemap, hub, and footer only after copy review.
6. Measure Search Console queries for those trades before expanding to roofing, restoration, or practices.

The voicemail article already speaks to practices. A practice landing page is a separate content decision, not part of this technical pass.

## Measurement limits

- No Search Console UI access, so coverage, sitemap processing, and the brief’s 90-day query table were not re-verified.
- No GA4 UI access, so historical event quality was inferred from source.
- No CrUX/field CWV. Lab Lighthouse is a homepage baseline only.
- Chat and form success tracking was verified in source and local preview. A live GA4 DebugView hit was not recorded, because production was not deployed and preview hosts correctly silence GA4.

## 7 / 30 / 90 day plan

### First 7 days

- Geoffrey reviews this PR, especially `vercel.json` host rules and success-only `generate_lead`.
- Confirm whether Vercel production tracks `main` or `dev`.
- After authorized deploy: verify Search Console token, submit sitemap, request indexing for priority URLs.
- In GA4, mark `generate_lead` as a conversion and confirm DebugView on the live host only.
- Watch for 404s on the verification URL and `/blog`.

### First 30 days

- Compare GA4 lead counts before and after the success-only change.
- Review Search Console coverage and queries for `/features`, `/industries`, `/offering`, `/faq`, and the three articles.
- Decide whether HTTP www should be a single hop to the apex in Vercel domain settings.
- If approved, draft the first unique trade page from existing claims only.
- Re-run lab Lighthouse after deploy; request field CWV when CrUX or PageSpeed quota is available.

### First 90 days

- Use Search Console queries to decide whether plumbing, HVAC, and electrical pages are justified.
- Expand internal links from articles to the matching commercial page, still without new claims.
- Review whether `/industries` should remain the hub or become a directory of approved trade pages.
- Re-audit duplicate hosts, sitemap lastmod, and conversion quality.
- Keep production deploys on the approved branch only.

## Deliverables

- `SEO_AUDIT.md`
- `SEO_REMEDIATION_LOG.md`
- `SEO_PAGE_INVENTORY.csv`
- `ANALYTICS_EVENT_MAP.md`
- `SEO_DEPLOYMENT_CHECKLIST.md`
