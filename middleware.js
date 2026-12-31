const VERIFICATION_PATHS = new Set([
  '/googlea8434566ec92998f',
  '/googlea8434566ec92998f.html',
]);

export const config = {
  matcher: ['/googlea8434566ec92998f', '/googlea8434566ec92998f.html'],
};

export default function middleware(request) {
  const pathname = new URL(request.url).pathname;
  if (!VERIFICATION_PATHS.has(pathname)) {
    return;
  }

  // cleanUrls redirects *.html to the extensionless path. Serve the Search
  // Console token on both URLs so verification does not 404 after the redirect.
  return new Response('google-site-verification: googlea8434566ec92998f.html', {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate',
    },
  });
}
