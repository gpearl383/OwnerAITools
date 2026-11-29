/**
 * Forward time-entry traffic to the OwnerAI-Field service (separate tenant).
 * Never reuse the field service's Supabase or Zoho credentials here.
 */

export function fieldServiceUrl() {
  return String(process.env.FIELD_SERVICE_URL || '').replace(/\/$/, '');
}

export function fieldForwardSecret() {
  return process.env.FIELD_FORWARD_SECRET || '';
}

export async function forwardToField(path, body, { headers = {} } = {}) {
  const base = fieldServiceUrl();
  if (!base) {
    return {
      ok: false,
      skipped: true,
      reason: 'FIELD_SERVICE_URL unset',
      speak: 'The field time-entry service is not configured right now.',
    };
  }
  const secret = fieldForwardSecret();
  const res = await fetch(`${base}${path.startsWith('/') ? path : `/${path}`}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(secret ? { 'x-field-forward-secret': secret } : {}),
      ...headers,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { ok: false, speak: 'Field service returned an unexpected response.', raw: text.slice(0, 200) };
  }
  return { http_status: res.status, ...json };
}

/** True when the field service reports an interaction that entered time-entry. */
export function fieldEnteredTimeEntry(result) {
  if (!result || result.skipped) return false;
  if (result.summary) return true;
  if (result.entered_time_entry) return true;
  if (result.interaction_id && result.ok !== undefined) return !!result.ok || !!result.denied;
  return false;
}
