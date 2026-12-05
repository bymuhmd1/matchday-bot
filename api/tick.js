import { timingSafeEqual } from 'node:crypto';
import { sendMessage, esc } from '../lib/tg.js';
import { getState, saveState } from '../lib/store.js';
import * as fb from '../lib/football.js';
import { clubAr } from '../data/clubs.js';
import { pickFor, formatPick } from '../lib/entertainment.js';
import { ymd, ymdCompact, localParts, weekKey, fmtKickoff } from '../lib/time.js';

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function safeEqual(a, b) {
  const A = Buffer.from(String(a ?? ''));
  const B = Buffer.from(String(b ?? ''));
  if (!B.length || A.length !== B.length) return false;
  return timingSafeEqual(A, B);
}

async function dailyPick(state, owner, log, now) {
  const p = localParts(now);
  const today = ymd(now);
  if (p.hour < 9 || state.last_pick_day === today) return;
  const item = pickFor(today);
  if (!item) return;
  await sendMessage(owner, `🎁 <b>اقتراح النهاردة</b>\n\n${formatPick(item)}`);
  state.last_pick_day = today;
  log.pick = item.id;
}

async function matchAlerts(state, owner, log, now) {
  const favs = state.favorites || [];
  if (!favs.length) {
    log.alerts = 'no-favorites';
    return;
  }
  const slugs = [...new Set(favs.map((f) => f.slug).filter(Boolean))];
  if (!slugs.length) return;
  const names = new Set(favs.map((f) => norm(f.name)));
  let matches = [];
  try {
    matches = await fb.matchesOn(slugs, ymdCompact(now));
  } catch (e) {
    log.alerts = `fetch-failed: ${e.message}`;
    return;
  }
  const mine = matches.filter((m) => names.has(norm(m.home.name)) || names.has(norm(m.away.name)));
  log.matches = mine.length;

  for (const m of mine) {
    const h = esc(clubAr(m.home.name));
    const a = esc(clubAr(m.away.name));

    if (state.alerts.pre && m.state === 'pre' && m.kickoff) {
      const mins = (new Date(m.kickoff).getTime() - now.getTime()) / 60000;
      if (mins > 15 && mins <= 40 && !state.notified[`pre:${m.id}`]) {
        await sendMessage(
          owner,
          `⏰ <b>بعد ${Math.round(mins)} دقيقة</b>\n${h} × ${a}\n🏆 ${esc(m.league)} · ${fmtKickoff(m.kickoff)}`
        );
        state.notified[`pre:${m.id}`] = now.getTime();
        log.pre = (log.pre || 0) + 1;
      }
    }

    if (m.state === 'in') {
      const cur = `${m.home.score}:${m.away.score}`;
      const prev = state.scores[m.id];
      if (prev && prev !== cur && state.alerts.goals) {
        await sendMessage(owner, `⚽ <b>هدف!</b> ${esc(m.clock)}\n${h} <b>${m.home.score} - ${m.away.score}</b> ${a}\n🏆 ${esc(m.league)}`);
        log.goals = (log.goals || 0) + 1;
      }
      state.scores[m.id] = cur;
    }

    if (m.state === 'post' && state.alerts.ft && !state.notified[`ft:${m.id}`]) {
      let goals = [];
      try {
        const s = await fb.matchSummary(m.slug, m.id);
        goals = s.events.filter((e) => /goal/i.test(e.type)).slice(0, 8);
      } catch {}
      const g = goals.length ? '\n' + goals.map((x) => `⚽ ${esc(x.clock)} ${esc(x.text.slice(0, 110))}`).join('\n') : '';
      await sendMessage(owner, `🏁 <b>خلصت</b>\n${h} <b>${m.home.score} - ${m.away.score}</b> ${a}\n🏆 ${esc(m.league)}${g}`);
      state.notified[`ft:${m.id}`] = now.getTime();
      delete state.scores[m.id];
      log.ft = (log.ft || 0) + 1;
    }
  }
}

async function weeklyDigest(state, owner, log, now) {
  const p = localParts(now);
  const wk = weekKey(now);
  if (p.weekday !== 'Sun' || p.hour < 20 || state.last_digest_week === wk) return;
  const favs = state.favorites || [];
  if (!favs.length) return;
  const slugs = [...new Set(favs.map((f) => f.slug).filter(Boolean))];
  const names = new Set(favs.map((f) => norm(f.name)));
  const mine = (m) => names.has(norm(m.home.name)) || names.has(norm(m.away.name));
  const past = Array.from({ length: 7 }, (_, i) => new Date(now.getTime() - i * 86400000));
  const future = Array.from({ length: 4 }, (_, i) => new Date(now.getTime() + i * 86400000));
  const [pr, fr] = await Promise.all([
    Promise.all(past.map((d) => fb.matchesOn(slugs, ymdCompact(d)).catch(() => []))),
    Promise.all(future.map((d) => fb.matchesOn(slugs, ymdCompact(d)).catch(() => []))),
  ]);
  const results = pr.flat().filter((m) => m.state === 'post' && mine(m));
  const upcoming = fr.flat().filter((m) => m.state === 'pre' && mine(m));
  const lines = [`🗓 <b>ملخص الأسبوع</b> · ${esc(favs.map((f) => f.ar).join('، '))}`, '', '<b>النتايج</b>'];
  lines.push(
    results.length
      ? results
          .map((m) => `✅ ${esc(clubAr(m.home.name))} <b>${m.home.score} - ${m.away.score}</b> ${esc(clubAr(m.away.name))}`)
          .join('\n')
      : 'مفيش نتايج الأسبوع ده.'
  );
  lines.push('', '<b>الجاي</b>');
  lines.push(
    upcoming.length
      ? upcoming.slice(0, 10).map((m) => `🕒 ${fmtKickoff(m.kickoff)} · ${esc(clubAr(m.home.name))} × ${esc(clubAr(m.away.name))}`).join('\n')
      : 'مفيش ماتشات قريبة.'
  );
  await sendMessage(owner, lines.join('\n'));
  state.last_digest_week = wk;
  log.digest = wk;
}

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET || '';
  const auth = req.headers.authorization || '';
  const given = auth.startsWith('Bearer ') ? auth.slice(7) : req.headers['x-tick-secret'] || req.query?.secret || '';
  if (!secret || !safeEqual(given, secret)) {
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }

  const job = String(req.query?.job || 'all');
  const now = new Date();
  const log = {};
  const state = await getState();
  const before = JSON.stringify(state);
  const owner = state.owner_chat_id;
  if (!owner) {
    res.status(200).json({ ok: true, skipped: 'no-owner' });
    return;
  }

  try {
    if (job === 'pick' || job === 'all') await dailyPick(state, owner, log, now);
    if (job === 'alerts' || job === 'all') await matchAlerts(state, owner, log, now);
    if (job === 'digest' || job === 'all') await weeklyDigest(state, owner, log, now);

    const cutoff = now.getTime() - 3 * 86400000;
    for (const [k, v] of Object.entries(state.notified || {})) {
      if (typeof v === 'number' && v < cutoff) delete state.notified[k];
    }
    if (JSON.stringify(state) !== before) await saveState(state);
    res.status(200).json({ ok: true, job, changed: JSON.stringify(state) !== before, ...log });
  } catch (e) {
    console.error('tick failed', e);
    res.status(500).json({ ok: false, error: e.message });
  }
}
