# OwnerAI analytics event map

Audit date: 2026-12-30. Property: GA4 `G-EY7QE8XTFS`. Google Ads and Meta Pixel IDs are empty in `assets/consent.js`.

Authenticated GA4 and Search Console access was not available for this audit. Event firing was verified from source, host gating, and local preview. Live DebugView was not opened.

## Collection rules

| Rule | Implementation |
|---|---|
| Live hosts only | Tracking IDs are cleared unless hostname is `owneraitools.com` or `www.owneraitools.com`. Localhost and `*.vercel.app` stay silent. |
| Consent Mode v2 | Google tags load with `ad_storage`, `ad_user_data`, `ad_personalization`, and `analytics_storage` defaulted to `denied`. Accept updates those flags to `granted`. |
| Meta Pixel | Loads only after Accept. Pixel ID is currently empty, so Meta does not load. |
| No PII in events | Event parameters use form IDs, lead source labels, and link URLs. Name, phone, email, and business text are not sent to GA4. |
| Lead events | `generate_lead` fires only after `/api/chat` returns success. Click, invalid submit, and failed API responses do not count as leads. |

## Events

| Event | Trigger | Parameters | Success condition | Where |
|---|---|---|---|---|
| `page_view` | GA4 config on live host | default GA4 params | Consent Mode may send cookieless pings while denied | All marketing pages that load `consent.js` |
| `form_start` | First focus inside `#fallbackForm` or `.cw-lead` | `form_id`, `lead_source` | Once per form per page view | Homepage form; chat lead form |
| `generate_lead` | Homepage callback form | `form_id=fallbackForm`, `lead_source=home_fallback` | `POST /api/chat` returns OK | `assets/site.js` |
| `generate_lead` | Chat “Request a callback” | `form_id=chat_lead`, `lead_source=chat` | `POST /api/chat` returns OK | `assets/chat.js` |
| `chat_open` | First click on chat launch or teaser | `engagement_source=widget` | Click only; not a lead | `assets/consent.js` |
| `calculator_engage` | First input/change in `#roi` | `form_id=missed_call_calculator` | Once per page view | Offering ROI sliders `#roi-calls` and `#roi-value` |
| `phone_call_click` | Click `tel:` link | `link_url` | Click | Sitewide |
| `booking_click` | Click a `cal.com` link | `link_url` | Click | Sitewide |
| `email_click` | Click `mailto:` link | `link_url` | Click | Sitewide |

## What this audit changed

- Removed `generate_lead` from the chat button click handler and from the homepage form `submit` handler. Those fired before the API confirmed success.
- Bound calculator engagement to the live `#roi` section. The previous selector `#mcc` is not on the current offering page.
- Left consent copy, cookie name `oat_consent`, GA4 ID, and live-host gating unchanged.

## Recommended GA4 configuration after deploy

These are property settings, not code changes. They need Geoffrey’s approval and GA4 access.

1. Mark `generate_lead` as a conversion.
2. Keep `phone_call_click`, `booking_click`, and `email_click` as secondary conversions or key events, labeled as intent rather than completed leads.
3. Confirm unwanted referrals and internal traffic filters.
4. Confirm the web stream still uses `https://owneraitools.com`.
5. After production deploy, use DebugView on the live host only. Do not test conversions on preview hosts.

## Out of scope

- Changing the GA4 property, creating Google Ads conversions, or adding a Meta Pixel.
- Sending CRM, Retell, or dashboard events into GA4.
- Measuring demo-line calls that never touch the website.
