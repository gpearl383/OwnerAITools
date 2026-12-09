#!/usr/bin/env node
// Bake off LLM models on the OwnerAI Testing Line (demo-voice-staging) only.
// Does NOT touch the public demo line (+15169731973).
//
//   RETELL_API_KEY=... node scripts/bakeoff-staging-models.mjs
//
// For each model: PATCH staging LLM model_config → sync sim defs to staging llm →
// create-batch-test → wait → print pass/fail. Restores the starting model at the end
// unless --leave-model=<id> is passed.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.retellai.com';
const CASES_PATH = path.join(ROOT, 'retell/simulations/demo-voice.cases.json');
const MANIFEST = path.join(ROOT, 'retell/manifest.json');

function loadEnvLocal() {
  const p = path.join(ROOT, '.env.local');
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!(k in process.env)) process.env[k] = v;
  }
}

loadEnvLocal();

const KEY = process.env.RETELL_API_KEY;
const MODELS = ['gpt-4.1', 'tell-1', 'gpt-6.1-terra'];
const leaveArg = process.argv.find((a) => a.startsWith('--leave-model='));
const leaveModel = leaveArg ? leaveArg.split('=')[1] : null;

function fail(msg) {
  console.error(`error: ${msg}`);
  process.exit(1);
}

async function api(method, endpoint, body) {
  const res = await fetch(`${API}${endpoint}`, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) throw new Error(`${method} ${endpoint} -> ${res.status}: ${text}`);
  return data;
}

async function setModel(llmId, model, temperature = 0.2) {
  const updated = await api('PATCH', `/update-retell-llm/${llmId}`, {
    model_config: {
      type: 'cascading',
      primary: { model, tier: 'standard' },
      temperature,
    },
  });
  const live =
    updated.model_config?.primary?.model || updated.model || '(unknown)';
  console.log(`  set model_config.primary.model=${model} (live reports ${live})`);
  return updated;
}

async function syncAndRun(llmId, model) {
  const pack = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
  const definitionIds = [];
  for (const c of pack.cases) {
    const body = {
      name: `bakeoff-${model}-${c.name}`,
      response_engine: { type: 'retell-llm', llm_id: llmId },
      user_prompt: c.user_prompt,
      metrics: c.metrics,
      tool_mocks: c.tool_mocks || [],
    };
    const def = await api('POST', '/create-test-case-definition', body);
    definitionIds.push(def.test_case_definition_id);
    console.log(`  case ${c.key} -> ${def.test_case_definition_id}`);
  }

  const batch = await api('POST', '/create-batch-test', {
    response_engine: { type: 'retell-llm', llm_id: llmId },
    test_case_definition_ids: definitionIds,
  });
  const jobId = batch.test_case_batch_job_id;
  console.log(`  batch job: ${jobId}`);

  for (let i = 0; i < 90; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const status = await api('GET', `/get-batch-test/${jobId}`);
    console.log(
      `  status=${status.status} pass=${status.pass_count} fail=${status.fail_count} error=${status.error_count} total=${status.total_count}`,
    );
    if (status.status === 'complete' || status.status === 'completed') {
      return {
        model,
        jobId,
        pass: status.pass_count || 0,
        fail: status.fail_count || 0,
        error: status.error_count || 0,
        total: status.total_count || definitionIds.length,
      };
    }
  }
  throw new Error(`batch ${jobId} still running after timeout`);
}

async function main() {
  if (!KEY) fail('RETELL_API_KEY is not set');
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const staging = manifest.agents.find((a) => a.name === 'demo-voice-staging');
  if (!staging) fail('demo-voice-staging missing from manifest');

  console.log(
    `Bake-off on staging LLM ${staging.llm_id} (agent ${staging.agent_id}). Public demo-voice is untouched.`,
  );

  const before = await api('GET', `/get-retell-llm/${staging.llm_id}`);
  const startModel =
    before.model_config?.primary?.model || before.model || 'gpt-4.1';
  const startTemp =
    typeof before.model_config?.temperature === 'number'
      ? before.model_config.temperature
      : typeof before.model_temperature === 'number'
        ? before.model_temperature
        : 0.2;
  console.log(`Starting model: ${startModel} (temp ${startTemp})`);

  const results = [];
  try {
    for (const model of MODELS) {
      console.log(`\n=== ${model} ===`);
      await setModel(staging.llm_id, model, startTemp);
      const row = await syncAndRun(staging.llm_id, model);
      results.push(row);
      console.log(
        `  RESULT ${model}: pass=${row.pass} fail=${row.fail} error=${row.error} / ${row.total}`,
      );
    }
  } finally {
    const restore = leaveModel || startModel;
    console.log(`\nRestoring staging LLM to ${restore}...`);
    await setModel(staging.llm_id, restore, startTemp);
  }

  console.log('\n=== Bake-off summary ===');
  for (const r of results) {
    const score = r.total ? ((r.pass / r.total) * 100).toFixed(1) : '0.0';
    console.log(
      `${r.model}: ${r.pass}/${r.total} pass (${score}%) fail=${r.fail} error=${r.error} job=${r.jobId}`,
    );
  }

  const ranked = [...results].sort((a, b) => {
    if (b.pass !== a.pass) return b.pass - a.pass;
    if (a.error !== b.error) return a.error - b.error;
    // Prefer Retell recommended Tell 1, then Terra, then gpt-4.1 on ties
    const pref = { 'tell-1': 0, 'gpt-6.1-terra': 1, 'gpt-4.1': 2 };
    return (pref[a.model] ?? 9) - (pref[b.model] ?? 9);
  });
  const winner = ranked[0];
  console.log(`\nWinner (by pass count, then preference): ${winner?.model}`);
  const outPath = path.join(ROOT, 'retell/simulations/bakeoff-staging-results.json');
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        ran_at: new Date().toISOString(),
        staging_llm_id: staging.llm_id,
        results,
        winner: winner?.model || null,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(`Wrote ${outPath}`);
}

main().catch((err) => fail(err.message || String(err)));
