/**
 * Deterministic spoken form of a US caller ID.
 * The voice model reads this string as written; it does not convert digits.
 */
import { normalizePhone } from './leads.mjs';

const DIGIT_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
];

/** @param {string} digits */
function spellGroup(digits) {
  return [...digits].map((d) => DIGIT_WORDS[Number(d)]).join(' ');
}

/**
 * @param {unknown} raw
 * @returns {string|null} e.g. "five one six … five five five … zero one nine seven"
 */
export function speakUsPhone(raw) {
  const e164 = normalizePhone(raw);
  if (!e164) return null;
  const national = e164.slice(2);
  if (!/^\d{10}$/.test(national)) return null;
  return [
    spellGroup(national.slice(0, 3)),
    spellGroup(national.slice(3, 6)),
    spellGroup(national.slice(6)),
  ].join(' … ');
}
