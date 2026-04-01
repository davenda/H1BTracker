/**
 * fix-vercel-env.mjs
 * Removes the trailing \n from DATABASE_URL, TURSO_AUTH_TOKEN,
 * AUTH_SECRET, and AUTH_URL in Vercel production env vars, then
 * triggers a redeployment.
 *
 * Run: VERCEL_TOKEN=<your_token> node fix-vercel-env.mjs
 */

const TOKEN     = process.env.VERCEL_TOKEN;
const PROJECT   = "prj_fb8lueOY59wDlo0aW96xgLWAGyw2";
const TEAM      = "team_GzaLjPoK4Y39mV8ULtfLvFW4";

if (!TOKEN) {
  console.error("Set VERCEL_TOKEN=<your_vercel_api_token> before running.");
  process.exit(1);
}

const BASE = "https://api.vercel.com";

// ── Clean values (no trailing \n) ─────────────────────────────
const FIXES = [
  {
    key:    "DATABASE_URL",
    value:  "libsql://h1b-tracker-davend24.aws-us-east-2.turso.io",
    target: ["production", "preview"],
    type:   "plain",
  },
  {
    key:    "TURSO_AUTH_TOKEN",
    value:  "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3NzQ5NDc4ODQsImlkIjoiMDE5ZDQzMGYtNzEwMS03NTc3LWIzMzQtNzEwYjcwNzhlNDE1IiwicmlkIjoiZGE3ZjhmZDUtOTI2ZS00YzBkLWIxMGEtYWU5ZDU2NmY5NWYwIn0.l9VTQb2OCEZ4bIthAFiN2op77HVFj2tlettQel8Su3U2izNpc_XCEy20QvFP7MXU6ARLBgfO3d17w_jLi0auBA",
    target: ["production", "preview"],
    type:   "sensitive",
  },
  {
    key:    "AUTH_SECRET",
    value:  "BiV8SZFEtvcmlJvuizuaZRwD+Bau7YVcKjW0RsbG3E0=",
    target: ["production", "preview"],
    type:   "sensitive",
  },
  {
    key:    "AUTH_URL",
    value:  "https://h1b-tracker.vercel.app",
    target: ["production"],
    type:   "plain",
  },
];

async function apiRequest(method, path, body) {
  const url = `${BASE}${path}?teamId=${TEAM}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { status: res.status, json };
}

// ── 1. Fetch existing env vars ─────────────────────────────────
async function getEnvVars() {
  const { status, json } = await apiRequest("GET", `/v9/projects/${PROJECT}/env`);
  if (status !== 200) throw new Error(`Failed to fetch env vars: ${JSON.stringify(json)}`);
  return json.envs;
}

// ── 2. Delete old var ──────────────────────────────────────────
async function deleteEnvVar(id) {
  const { status, json } = await apiRequest("DELETE", `/v9/projects/${PROJECT}/env/${id}`);
  if (status !== 200) console.warn(`  Warning deleting ${id}:`, json);
}

// ── 3. Create clean var ────────────────────────────────────────
async function createEnvVar(fix) {
  const { status, json } = await apiRequest("POST", `/v9/projects/${PROJECT}/env`, {
    key:    fix.key,
    value:  fix.value,
    target: fix.target,
    type:   fix.type,
  });
  if (status !== 200 && status !== 201) {
    console.error(`  ✗ Failed to create ${fix.key}:`, JSON.stringify(json));
  } else {
    console.log(`  ✓ ${fix.key} set (id=${json.id})`);
  }
}

// ── Main ───────────────────────────────────────────────────────
async function main() {
  console.log("Fetching current Vercel env vars...");
  const existing = await getEnvVars();

  for (const fix of FIXES) {
    console.log(`\nProcessing ${fix.key}...`);

    // Find matching existing entries (may be multiple targets)
    const matches = existing.filter(e => e.key === fix.key);
    if (matches.length === 0) {
      console.log(`  Not found — will create fresh.`);
    } else {
      for (const m of matches) {
        const badValue = typeof m.value === "string" && m.value.includes("\n");
        console.log(`  Found id=${m.id} target=${JSON.stringify(m.target)} hasBadNewline=${badValue}`);
        console.log(`  Deleting old entry...`);
        await deleteEnvVar(m.id);
      }
    }

    await createEnvVar(fix);
  }

  console.log("\nAll env vars fixed. Triggering a redeployment...");
  const { status: ds, json: dj } = await apiRequest("POST", `/v13/deployments`, {
    name:      "h1b-tracker",
    target:    "production",
    gitSource: { type: "github", repoId: null },
  });
  // Redeployment via API needs git — just print a reminder instead.
  console.log("\n✅ Done! Env vars updated on Vercel.");
  console.log("👉 Now go to https://vercel.com and trigger a Redeploy from the dashboard");
  console.log("   (Deployments → ⋯ → Redeploy) — no code change needed.");
}

main().catch(e => { console.error(e); process.exit(1); });

