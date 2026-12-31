// Static technical SEO checks for owneraitools.com.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function read(rel) {
  return readFile(join(ROOT, rel), 'utf8');
}

function jsonLdBlocks(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (m) => JSON.parse(m[1])
  );
}

const pages = [
  { file: 'index.html', url: 'https://owneraitools.com/', index: true },
  { file: 'features.html', url: 'https://owneraitools.com/features', index: true },
  { file: 'industries.html', url: 'https://owneraitools.com/industries', index: true },
  { file: 'offering.html', url: 'https://owneraitools.com/offering', index: true },
  { file: 'faq.html', url: 'https://owneraitools.com/faq', index: true },
  { file: 'blog/index.html', url: 'https://owneraitools.com/blog', index: true },
  { file: 'blog/what-a-missed-call-costs.html', url: 'https://owneraitools.com/blog/what-a-missed-call-costs', index: true },
  { file: 'blog/answering-service-vs-ai-receptionist.html', url: 'https://owneraitools.com/blog/answering-service-vs-ai-receptionist', index: true },
  { file: 'blog/stop-losing-patients-to-voicemail.html', url: 'https://owneraitools.com/blog/stop-losing-patients-to-voicemail', index: true },
  { file: 'privacy.html', url: 'https://owneraitools.com/privacy', index: true },
  { file: 'sms-terms.html', url: 'https://owneraitools.com/sms-terms', index: true },
  { file: 'terms.html', url: 'https://owneraitools.com/terms', index: true },
  { file: '404.html', url: null, index: false },
  { file: 'dashboard.html', url: null, index: false },
  { file: 'billing.html', url: null, index: false },
];

const titles = new Set();
for (const page of pages) {
  const html = await read(page.file);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const h1s = [...html.matchAll(/<h1[\s>]/g)];
  assert(title, `${page.file} is missing a title`);
  assert(!titles.has(title), `duplicate title: ${title}`);
  titles.add(title);
  assert(h1s.length === 1 || page.file === 'dashboard.html' || page.file === 'billing.html', `${page.file} should have one H1`);
  if (page.index) {
    assert(html.includes(`rel="canonical" href="${page.url}"`), `${page.file} canonical mismatch`);
    assert(/name="robots" content="index, follow"/.test(html), `${page.file} should be indexable`);
    assert(html.includes('property="og:title"'), `${page.file} missing og:title`);
    assert(html.includes('https://owneraitools.com/og-image.png'), `${page.file} missing OG image`);
    for (const block of jsonLdBlocks(html)) {
      assert(block['@context'] === 'https://schema.org', `${page.file} JSON-LD context`);
    }
  } else {
    assert(/noindex/.test(html), `${page.file} should be noindex`);
  }
}

const sitemap = await read('sitemap.xml');
for (const page of pages.filter((p) => p.index)) {
  assert(sitemap.includes(`<loc>${page.url}</loc>`), `sitemap missing ${page.url}`);
}
assert(!sitemap.includes('/dashboard'), 'sitemap should omit dashboard');
assert(!sitemap.includes('/billing'), 'sitemap should omit billing');

const robots = await read('robots.txt');
assert(robots.includes('Sitemap: https://owneraitools.com/sitemap.xml'), 'robots sitemap');
assert(robots.includes('Disallow: /dashboard'), 'robots dashboard');
assert(robots.includes('Disallow: /billing'), 'robots billing');
assert(robots.includes('Disallow: /api/'), 'robots api');

const consent = await read('assets/consent.js');
assert(consent.includes("GA4_ID = 'G-EY7QE8XTFS'"), 'GA4 ID missing');
assert(consent.includes("host === 'owneraitools.com'"), 'live-host gating missing');
assert(!/generate_lead/.test(consent), 'consent.js should not fire generate_lead');
assert(consent.includes("getElementById('roi')"), 'calculator should bind to live ROI section');

const siteJs = await read('assets/site.js');
assert(siteJs.includes("if (!res.ok) throw new Error('bad status');"), 'form still checks API success');
assert(siteJs.indexOf("window.oatTrack") > siteJs.indexOf("if (!res.ok)"), 'form lead event must follow success');

const chatJs = await read('assets/chat.js');
assert(chatJs.includes('res && res.ok && typeof window.oatTrack'), 'chat lead event must follow success');

const middleware = await read('middleware.js');
assert(middleware.includes('/googlea8434566ec92998f.html'), 'GSC html path');
assert(middleware.includes('google-site-verification: googlea8434566ec92998f.html'), 'GSC token body');

const vercel = JSON.parse(await read('vercel.json'));
assert(vercel.cleanUrls === true, 'cleanUrls');
assert(vercel.trailingSlash === false, 'trailingSlash');
assert(
  vercel.redirects.some((r) => r.source === '/pricing' && r.destination === '/offering'),
  'pricing redirect'
);
assert(
  vercel.redirects.some((r) => r.source === '/' && r.destination === 'https://owneraitools.com/' && (r.has || []).some((h) => h.value === 'owneraitools.vercel.app')),
  'vercel.app homepage redirect'
);
assert(
  vercel.redirects.some((r) => r.source === '/:path*' && r.destination === 'https://owneraitools.com/:path*' && (r.has || []).some((h) => h.value === 'owneraitools.vercel.app')),
  'vercel.app path redirect'
);

const llms = await read('llms.txt');
assert(llms.includes('https://owneraitools.com/features'), 'llms.txt features');
assert(!/\$\d/.test(llms), 'llms.txt must not invent prices');

console.log('SEO checks passed');
