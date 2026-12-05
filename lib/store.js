const MEM = new Map();

function upstashCfg() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

function ghCfg() {
  const repo = process.env.GH_STATE_REPO;
  const token = process.env.GH_STATE_TOKEN;
  if (!repo || !token) return null;
  return { repo, token, branch: process.env.GH_STATE_BRANCH || 'bot-state' };
}

export function storageBackend() {
  if (upstashCfg()) return 'upstash';
  if (ghCfg()) return 'github';
  return 'memory';
}

async function upstash(...cmd) {
  const { url, token } = upstashCfg();
  const r = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(cmd),
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json().catch(() => null);
  if (!j || j.error) throw new Error(`kv error: ${j?.error || `HTTP ${r.status}`}`);
  return j.result;
}

function ghHeaders(token) {
  return {
    authorization: `Bearer ${token}`,
    accept: 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
    'user-agent': 'matchday-bot',
    'content-type': 'application/json',
  };
}

async function ghRead(key) {
  const { repo, token, branch } = ghCfg();
  const url = `https://api.github.com/repos/${repo}/contents/state/${key}.json?ref=${encodeURIComponent(branch)}`;
  const r = await fetch(url, { headers: ghHeaders(token), signal: AbortSignal.timeout(12000) });
  if (r.status === 404) return { raw: null, sha: null };
  if (!r.ok) throw new Error(`gh read failed: HTTP ${r.status}`);
  const j = await r.json();
  return { raw: Buffer.from(j.content || '', 'base64').toString('utf8'), sha: j.sha };
}

async function ghWrite(key, value, sha) {
  const { repo, token, branch } = ghCfg();
  const url = `https://api.github.com/repos/${repo}/contents/state/${key}.json`;
  const body = {
    message: `state: ${key} @ ${new Date().toISOString()}`,
    content: Buffer.from(value, 'utf8').toString('base64'),
    branch,
  };
  if (sha) body.sha = sha;
  const r = await fetch(url, {
    method: 'PUT',
    headers: ghHeaders(token),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`gh write failed: HTTP ${r.status} ${t.slice(0, 200)}`);
  }
}

export const DEFAULT_STATE = {
  owner_chat_id: null,
  owner_since: null,
  favorites: [],
  alerts: { pre: true, goals: true, ft: true },
  last_pick_day: null,
  last_digest_week: null,
  notified: {},
  scores: {},
  attempts: {},
};

function merge(base, patch) {
  return {
    ...DEFAULT_STATE,
    ...base,
    ...patch,
    alerts: { ...DEFAULT_STATE.alerts, ...(base?.alerts || {}), ...(patch?.alerts || {}) },
  };
}

export async function getState() {
  const b = storageBackend();
  let raw = null;
  if (b === 'upstash') raw = await upstash('GET', 'bot:state');
  else if (b === 'github') raw = (await ghRead('state')).raw;
  else raw = MEM.get('state') || null;
  if (!raw) return { ...DEFAULT_STATE, alerts: { ...DEFAULT_STATE.alerts } };
  try {
    return merge(JSON.parse(raw), {});
  } catch {
    return { ...DEFAULT_STATE, alerts: { ...DEFAULT_STATE.alerts } };
  }
}

export async function saveState(state) {
  const b = storageBackend();
  const value = JSON.stringify(state);
  if (b === 'upstash') return upstash('SET', 'bot:state', value);
  if (b === 'github') {
    const { sha } = await ghRead('state');
    try {
      return await ghWrite('state', value, sha);
    } catch (e) {
      const again = await ghRead('state');
      return ghWrite('state', value, again.sha);
    }
  }
  MEM.set('state', value);
}

export async function updateState(fn) {
  const s = await getState();
  const next = (await fn(s)) || s;
  await saveState(next);
  return next;
}
