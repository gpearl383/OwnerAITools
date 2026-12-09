#!/usr/bin/env node
// Sanity-check model_config migration helpers used by push-retell.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  }
}

// Mirror of llmPatchBody in push-retell.mjs (keep in sync).
const LLM_KEYS = [
  'model_config',
  'begin_message',
  'start_speaker',
  'general_tools',
  'default_dynamic_variables',
];

function llmPatchBody(prompt, llm) {
  const body = { general_prompt: prompt };
  for (const k of LLM_KEYS) {
    if (llm[k] !== undefined) body[k] = llm[k];
  }
  if (!body.model_config && (llm.model || llm.model_temperature !== undefined)) {
    body.model_config = {
      type: 'cascading',
      primary: { model: llm.model || 'gpt-4.1', tier: 'standard' },
    };
    if (typeof llm.model_temperature === 'number') {
      body.model_config.temperature = llm.model_temperature;
    }
  }
  return body;
}

const modern = llmPatchBody('hi', {
  model_config: {
    type: 'cascading',
    primary: { model: 'tell-1', tier: 'standard' },
    temperature: 0.2,
  },
  begin_message: 'Hello',
});
assert(modern.model_config.primary.model === 'tell-1', 'modern model_config');
assert(modern.model === undefined, 'no legacy model on modern patch');
assert(modern.model_temperature === undefined, 'no legacy temperature on modern patch');

const legacy = llmPatchBody('hi', { model: 'gpt-6.1-terra', model_temperature: 0.1 });
assert(legacy.model_config.primary.model === 'gpt-6.1-terra', 'legacy fold');
assert(legacy.model_config.temperature === 0.1, 'legacy temperature fold');
assert(legacy.model === undefined, 'legacy model not forwarded');

const manifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'retell', 'manifest.json'), 'utf8'),
);
const names = (manifest.agents || [])
  .map((a) => a.name)
  .filter((name) => fs.existsSync(path.join(ROOT, 'retell', `${name}.config.json`)));
assert(names.length > 0, 'manifest lists at least one agent config');

for (const name of names) {
  const cfg = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'retell', `${name}.config.json`), 'utf8'),
  );
  assert(cfg.llm.model === undefined, `${name}: no top-level model`);
  assert(cfg.llm.model_temperature === undefined, `${name}: no top-level model_temperature`);
  assert(cfg.llm.model_config?.primary?.model, `${name}: model_config.primary.model`);
  if (cfg.agent?.handbook_config?.speech_normalization !== undefined) {
    const sn = cfg.agent.handbook_config.speech_normalization;
    assert(typeof sn === 'object' && sn !== null && !Array.isArray(sn), `${name}: handbook object`);
    assert(sn !== true && sn !== false, `${name}: handbook not boolean`);
  }
}

console.log('test-push-retell-model-config: PASS');
