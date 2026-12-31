# OwnerAI SEO remediation log

Date: 2026-12-30  
Site: https://owneraitools.com  
Branch: `cursor/ownerai-seo-remediation-18ad`  
Base: `origin/dev`, plus live `assets/consent.js`, `middleware.js`, and the Search Console verification file from `origin/main`.

Live marketing HTML currently matches `origin/dev` home-services copy. Live `consent.js` matches `origin/main` GA4 gating. `origin/main` homepage copy is a phone-first rebrand and was not used, so this work does not rewrite live titles, H1s, pricing, or body copy.

No production deploy was made.

## Implemented

| Change | Files | Why | Risk |
|---|---|---|---|
| Restore Search Console verification on both `/googlea8434566ec92998f` and `.html` | `middleware.js`, `googlea8434566ec92998f.html`, `scripts/dev-server.mjs` | Live verification URL 308s, then 404s | Low. Token file only. |
| Fire `generate_lead` only after successful `/api/chat` | `assets/consent.js`, `assets/site.js`, `assets/chat.js` | Live code counted chat clicks and form submits before API success | Medium. Conversion counts will drop to successful leads only. Form and chat UX unchanged. |
| Track `form_start` and live ROI calculator engagement | `assets/consent.js` | Funnel measurement; calculator selector `#mcc` did not match `#roi` | Low |
| Keep GA4 live-host gating and Consent Mode v2 | `assets/consent.js` | Prevent localhost/preview pollution | Low. Consent behavior unchanged. |
| Add `robots` `index,follow` and JSON-LD on commercial pages | `index.html`, `features.html`, `industries.html`, `offering.html`, `faq.html` | Features and offering had no structured data | Low. Visible copy unchanged. |
| Insights index at `/blog` | `blog/index.html`, footer links, article back links, sitemap, `llms.txt` | `/blog` 404s; articles were reachable mainly from the homepage | Low. New index uses existing article titles and homepage excerpts. |
| Article metadata and internal links | `blog/*.html` | Twitter tags, publisher `@id`, related commercial links | Low. Article body copy unchanged. |
| Legal Open Graph tags | `privacy.html`, `terms.html`, `sms-terms.html` | Share previews | Low |
| Branded 404 | `404.html` | Live unknown URLs return genuine 404 plain text | Low |
| `llms.txt` | `llms.txt` | Discovery file with existing public facts only | Low |
| Sitemap lastmod and `/blog` | `sitemap.xml` | Live lastmod values were July 2026; `changefreq`/`priority` removed | Low |
| `robots.txt` Disallow `/api/` | `robots.txt` | Keep API routes out of crawl budget | Low |
| Dashboard/billing `X-Robots-Tag` | `vercel.json` | Meta noindex already present; header covers crawlers that skip HTML | Low |
| CI SEO checks | `scripts/test-seo.mjs`, `.github/workflows/ci.yml` | Prevent regressions | Low |

## Implemented, needs review before production

| Change | Files | Why | Why review is required |
|---|---|---|---|
| 308 `owneraitools.vercel.app` to `https://owneraitools.com/:path*` | `vercel.json` | Duplicate host currently returns 200 | Production routing change |
| `X-Robots-Tag: noindex, nofollow` on `*.vercel.app` | `vercel.json` | Preview and production alias should not compete with the apex | Indexing/header change. Confirm preview URLs should stay noindex. |

## Not implemented

| Item | Reason |
|---|---|
| New plumber/HVAC/electrician landing pages | Brief requires strategy first. Documented in `SEO_AUDIT.md`. Needs Geoffrey’s approval. |
| Homepage or offering copy, pricing, package minutes, branding, or layout redesign | Explicitly out of scope unless Geoffrey approves. |
| Merge `origin/main` marketing HTML | That branch changes live positioning to phone-first copy. |
| Production deploy | Not authorized. |
| HTTP www single-hop redirect | Live `http://www.owneraitools.com` currently takes two hops: HTTP→HTTPS www, then apex. Fixing that is a Vercel/domain setting, not a repo HTML change. |
| `/FEATURES` case redirect | Uppercase paths 404. Low traffic risk; leave unless Search Console shows demand. |
| Field Core Web Vitals | PageSpeed Insights API quota was exhausted. Lab Lighthouse was used instead. |
| Search Console coverage / GA4 DebugView | Authenticated access was not available. |
| Industry pages, new claims, new prices | Would invent or change commercial content. |

## Verification performed

- `node scripts/test-seo.mjs`
- Existing CI unit scripts
- JSON-LD parse of marketing and blog HTML
- Local preview crawl of commercial, blog, legal, GSC, sitemap, robots, `llms.txt`, and 404 URLs
- Browser pass of homepage, nav pages, ROI sliders, `/blog`, chat launcher, callback form, and branded 404
- Live crawl of production URLs, redirects, GSC 404, and `owneraitools.vercel.app`
- Lab Lighthouse mobile homepage on live production: Performance 90, Accessibility 96, Best Practices 100, SEO 100. LCP 3.5s. This is a pre-deploy baseline.

## Copy and functionality preserved

- Homepage title remains `OwnerAI — AI Receptionist for Home Service Businesses`
- Homepage H1 remains `AI that answers, qualifies, and books your jobs.`
- Offering still says quote-led pricing with no OwnerAI dollar package prices
- Demo line, Cal.com booking, SMS consent checkbox, ROI calculator, chat widget, dashboard, and billing were not redesigned
