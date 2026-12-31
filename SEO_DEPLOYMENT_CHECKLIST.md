# OwnerAI SEO deployment checklist

Do not deploy to production without Geoffrey’s authorization.

This branch is based on `origin/dev` so live home-services copy stays intact. Do not merge `origin/main` marketing HTML as part of this SEO work. `origin/main` currently uses phone-first homepage copy.

Confirm which Git branch Vercel production actually tracks before any merge. The repo README says production deploys from `main`, but live marketing HTML currently matches `origin/dev`.

## Before merge

- [ ] Geoffrey reviews this PR and confirms live copy, pricing, demo, SMS, booking, ROI, chat, dashboard, and billing stay as they are.
- [ ] Confirm the PR base is `dev`, not `main`.
- [ ] Review `vercel.json` host redirect for `owneraitools.vercel.app` and `X-Robots-Tag` on `*.vercel.app`.
- [ ] Review conversion-tracking change: `generate_lead` now waits for a successful `/api/chat` response.
- [ ] Run `node scripts/test-seo.mjs` and the existing CI scripts.
- [ ] Preview the Vercel deployment for this branch. Do not treat a preview URL as production.

## Preview checks

- [ ] `/`, `/features`, `/industries`, `/offering`, `/faq` keep current titles, H1s, and quote-led pricing.
- [ ] `/blog` lists the three existing articles.
- [ ] `/googlea8434566ec92998f.html` and `/googlea8434566ec92998f` return `google-site-verification: googlea8434566ec92998f.html`.
- [ ] Unknown URL returns branded 404 with HTTP 404 and `noindex`.
- [ ] `/dashboard` and `/billing` send `X-Robots-Tag: noindex, nofollow`.
- [ ] Preview host does not send GA4 hits.
- [ ] Callback form and chat still submit; a failed submit does not show a success state on the homepage form.
- [ ] ROI sliders still update the monthly figure.
- [ ] Demo `tel:` links and Cal.com booking links still work.
- [ ] Cookie banner still appears only on the live host, and Cookie settings still reopens it.

## Production deploy, only after authorization

- [ ] Deploy the approved commit.
- [ ] Recheck apex HTTPS 200, www 308 to apex, `/pricing` 308 to `/offering`, `.html` and trailing-slash 308s.
- [ ] Recheck Search Console verification URL returns 200 with the token body.
- [ ] Recheck `https://owneraitools.vercel.app/` either 308s to the apex or sends `noindex`, depending on the approved `vercel.json`.
- [ ] Submit `https://owneraitools.com/sitemap.xml` in Search Console.
- [ ] Request indexing for `/`, `/features`, `/industries`, `/offering`, `/faq`, and `/blog`.
- [ ] In GA4 DebugView on the live host, confirm `generate_lead` fires only after a successful test lead, and that the event payload contains no name or phone.
- [ ] Confirm localhost and preview hosts remain silent.

## After deploy

- [ ] Watch Search Console coverage for the verification file, `/blog`, and 404s.
- [ ] Watch GA4 for a drop in `generate_lead` volume. That drop is expected if earlier events counted clicks and failed submits.
- [ ] Do not publish new industry landing pages until the strategy in `SEO_AUDIT.md` is approved.
