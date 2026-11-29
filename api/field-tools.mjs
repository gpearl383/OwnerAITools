// Proxy Retell custom tools to the OwnerAI-Field service.
// Keeps tool URLs on owneraitools.com while the field data plane stays separate.

import { retellVerifyKeys } from './lib/retell-verify.mjs';
import { forwardToField } from './lib/field-forward.mjs';
import crypto from 'node:crypto';

function verifyRetellSignature(rawBody, apiKey, signature) {
  if (!apiKey || !signature || typeof signature !== 'string') return false;
  const match = /^v=(\d+),d=(.*)$/.exec(signature);
  if (!match) return false;
  const [, timestamp, digest] = match;
  if (Math.abs(Date.now() - Number(timestamp)) > 5 * 60 * 1000) return false;
  try {
    const expected = crypto
      .createHmac('sha256', apiKey)
      .update(rawBody + timestamp)
      .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(digest, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export default async function handler(request) {
  if (request.method === 'GET') {
    return json(200, { ok: true, proxy: 'field-tools' });
  }
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });

  const rawBody = await request.text();
  const signature = request.headers.get('x-retell-signature');
  const keys = retellVerifyKeys();
  if (!keys.length || !keys.some((k) => verifyRetellSignature(rawBody, k, signature))) {
    return json(401, { error: 'Invalid signature' });
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json(400, { error: 'Invalid JSON' });
  }

  // Preserve Retell signature material for the field service by forwarding the
  // parsed tool call; field accepts X-Field-Forward-Secret from this proxy.
  const result = await forwardToField('/api/field', body, {
    headers: signature ? { 'x-retell-signature': signature } : {},
  });
  return json(result.http_status && result.http_status >= 400 ? result.http_status : 200, result);
}
