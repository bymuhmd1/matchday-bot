process.env.BOT_TOKEN = 'TEST:TOKEN';
process.env.BOT_SECRET = 'Maven2027!';
process.env.CRON_SECRET = 'tick-secret';
process.env.BOT_TZ = 'Africa/Cairo';

const sent = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts) => {
  const u = String(url);
  if (u.includes('api.telegram.org')) {
    const body = JSON.parse(opts.body || '{}');
    sent.push({ method: u.split('/').pop(), chat: body.chat_id, text: body.text });
    return new Response(JSON.stringify({ ok: true, result: { message_id: sent.length } }), {
      status: 200, headers: { 'content-type': 'application/json' },
    });
  }
  return realFetch(url, opts);
};

const { default: webhook } = await import('../api/telegram.js');
const { default: tick } = await import('../api/tick.js');

function call(handler, req) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      status(c) { this.statusCode = c; return this; },
      json(o) { resolve({ status: this.statusCode, body: o }); return this; },
      send(o) { resolve({ status: this.statusCode, body: o }); return this; },
    };
    handler(req, res).then(() => setTimeout(() => resolve({ status: res.statusCode }), 50));
  });
}

const OWNER = 7606882205;
const STRANGER = 111222333;
const update = (chatId, text) => ({ message: { chat: { id: chatId }, text } });

const steps = [
  ['stranger /start', STRANGER, '/start'],
  ['stranger wrong code', STRANGER, 'wrongpass'],
  ['owner /start', OWNER, '/start'],
  ['owner wrong code', OWNER, 'nope'],
  ['owner right code', OWNER, 'Maven2027!'],
  ['/help', OWNER, '/help'],
  ['/today', OWNER, '/today'],
  ['/today eng', OWNER, '/today eng'],
  ['/live', OWNER, '/live'],
  ['/table eng', OWNER, '/table eng'],
  ['/fav add أرسنال', OWNER, '/fav add أرسنال'],
  ['/fav', OWNER, '/fav'],
  ['/pick', OWNER, '/pick'],
  ['/pick anime', OWNER, '/pick anime'],
  ['/status', OWNER, '/status'],
  ['/digest', OWNER, '/digest'],
  ['stranger tries /today', STRANGER, '/today'],
];

for (const [label, chat, text] of steps) {
  const before = sent.length;
  await call(webhook, { method: 'POST', headers: {}, body: update(chat, text) });
  console.log(`\n=== ${label} ===`);
  for (const m of sent.slice(before)) console.log(`-> [${m.chat}] ${m.text}`);
}

const beforeTick = sent.length;
const r = await call(tick, { method: 'GET', headers: { authorization: 'Bearer tick-secret' }, query: { job: 'all' } });
console.log('\n=== tick ===', JSON.stringify(r.body));
for (const m of sent.slice(beforeTick)) console.log(`-> [${m.chat}] ${m.text}`);

const unauth = await call(tick, { method: 'GET', headers: {}, query: {} });
console.log('\n=== tick without secret ===', JSON.stringify(unauth.body));
