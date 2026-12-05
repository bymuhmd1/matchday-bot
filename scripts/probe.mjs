import * as fb from '../lib/football.js';
const range = '20261129-20261205';
const r = await fb.scoreboard('eng.1', range).catch((e) => ({ err: e.message }));
console.log('range query:', Array.isArray(r) ? `${r.length} events` : r);
for (const s of ['egy.1', 'egy.premier', 'egy.2', 'uefa.europa', 'ksa.1']) {
  try { const m = await fb.scoreboard(s, '20261205'); console.log(s, 'ok', m.length); }
  catch (e) { console.log(s, 'fail', e.message); }
}
const st = await fb.standings('eng.1');
console.log('standings rows', st.length, JSON.stringify(st[0]));
const t = await fb.teams('eng.1');
console.log('teams', t.length, t.slice(0, 3).map((x) => x.name).join(','));
const today = await fb.matchesOn(fb.DEFAULT_SLUGS, '20261205');
console.log('today', today.length, today.slice(0, 3).map((m) => `${m.league}: ${m.home.name} ${m.home.score}-${m.away.score} ${m.away.name} [${m.state}]`));
