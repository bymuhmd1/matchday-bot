import { timingSafeEqual } from 'node:crypto';
import { sendMessage, sendPhoto, esc } from '../lib/tg.js';
import { getState, saveState } from '../lib/store.js';
import * as fb from '../lib/football.js';
import { clubAr } from '../data/clubs.js';
import { pickFor, formatPick } from '../lib/entertainment.js';
import { ymd, ymdCompact, localParts, weekKey, fmtKickoff, fmtTime } from '../lib/time.js';

const BIG = ['eng.1', 'esp.1', 'uefa.champions'];

const PICK_SLOTS = [
  { key: 'morning', h: 9, ar: 'الصبح' },
  { key: 'afternoon', h: 15, ar: 'بعد الضهر' },
  { key: 'night', h: 21, ar: 'بالليل' },
];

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

const tn = (n) => esc(clubAr(n));
const lineFor = (m) => {
  const h = tn(m.home.name);
  const a = tn(m.away.name);
  if (m.state === 'in') return `🔴 <b>${esc(m.clock || m.detail)}</b> · ${h} <b>${m.home.score} - ${m.away.score}</b> ${a}`;
  if (m.state === 'post') return `✅ ${h} <b>${m.home.score} - ${m.away.score}</b> ${a}`;
  return `🕒 <b>${fmtTime(m.kickoff)}</b> · ${h} × ${a}`;
};

function grouped(matches) {
  const map = new Map();
  for (const m of matches) {
    if (!map.has(m.slug)) map.set(m.slug, []);
    map.get(m.slug).push(m);
  }
  const out = [];
  for (const [slug, list] of map) {
    out.push(`\n🏆 <b>${esc(fb.leagueAr(slug))}</b>`);
    for (const m of list) out.push(lineFor(m));
  }
  return out.join('\n');
}

async function todayBoard() {
  return fb.matchesOn(fb.DEFAULT_SLUGS, ymdCompact());
}

// 1) أول اليوم: قايمة ماتشات النهاردة + الاقتراح الترفيهي
async function morning(state, owner, log, now) {
  const p = localParts(now);
  const today = ymd(now);
  if (p.hour < 9 || state.last_morning_day === today) return;
  const matches = await todayBoard();
  if (matches.length) {
    await sendMessage(
      owner,
      `☀️ <b>صباح الخير — ماتشات النهاردة</b>\n${grouped(matches)}\n\n<i>${matches.length} ماتش · توقيت القاهرة</i>`
    );
    log.morning = matches.length;
  } else {
    await sendMessage(owner, '☀️ صباح الخير — مفيش ماتشات النهاردة في الدوريات المتابعة.');
    log.morning = 0;
  }
  state.last_morning_day = today;
}

async function dailyPick(state, owner, log, now) {
  const p = localParts(now);
  const today = ymd(now);
  state.pick_slots = state.pick_slots || {};
  let done = Array.isArray(state.pick_slots[today]) ? state.pick_slots[today] : [];
  // ترحيل: قبل التحديث كان فيه اقتراح واحد بس في اليوم
  if (!done.length && state.last_pick_day === today) done = ['morning'];

  const due = PICK_SLOTS.filter((s) => p.hour >= s.h && !done.includes(s.key));
  if (!due.length) {
    state.pick_slots = { [today]: done };
    return;
  }

  const slot = due[due.length - 1]; // أحدث ميعاد مستحق، مش كله ورا بعض
  const used = Array.isArray(state.pick_used) ? state.pick_used : [];
  const avoidCats = Array.isArray(state.pick_recent_cats) ? state.pick_recent_cats : [];
  const item = pickFor(today, { slot: slot.key, used, avoidCats });
  if (!item) return;

  await sendMessage(owner, `🎁 <b>اقتراح ${slot.ar}</b>\n\n${formatPick(item)}`);

  const marked = [...done, ...due.map((s) => s.key)];
  state.pick_slots = { [today]: [...new Set(marked)] };
  state.last_pick_day = today;
  state.pick_used = [...used, item.id].slice(-40);
  state.pick_recent_cats = [...avoidCats, item.cat].slice(-4);
  log.pick = `${slot.key}:${item.id}`;
}

// شعار الفريق من ESPN CDN كصورة مع الكابشن، ولو الصورة فشلت بنبعت نص عادي
async function sendWithLogo(owner, logo, caption) {
  if (!logo) return false;
  try {
    await sendPhoto(owner, logo, caption);
    return true;
  } catch {
    return false;
  }
}

// 2-4) تنبيهات الماتشات (مجمّعة عشان الضجيج يقل)
async function matchAlerts(state, owner, log, now) {
  const matches = await todayBoard().catch((e) => {
    log.alerts = `fetch-failed: ${e.message}`;
    return null;
  });
  if (!matches) return;
  log.matches = matches.length;

  const favs = state.favorites || [];
  const names = new Set(favs.map((f) => norm(f.name)));
  const isFav = (m) => names.has(norm(m.home.name)) || names.has(norm(m.away.name));
  const kickScope = state.scope?.kickoff || 'big';
  const liveScope = state.scope?.live || 'all';
  const a = state.alerts || {};

  const inKick = (m) => {
    if (kickScope === 'off' || !a.kickoff) return false;
    if (isFav(m)) return true;
    if (kickScope === 'all') return true;
    if (kickScope === 'big') return BIG.includes(m.slug);
    return false;
  };
  const inLive = (m) => a.goals && (liveScope === 'all' || isFav(m));

  const kickoffs = [];
  const goals = [];
  const halves = [];

  for (const m of matches) {
    const h = tn(m.home.name);
    const aName = tn(m.away.name);

    // قبل الماتش (٣٠ دقيقة) — للمفضلة بس
    if (a.pre && isFav(m) && m.state === 'pre' && m.kickoff) {
      const mins = (new Date(m.kickoff).getTime() - now.getTime()) / 60000;
      if (mins > 15 && mins <= 40 && !state.notified[`pre:${m.id}`]) {
        await sendMessage(owner, `⏰ <b>بعد ${Math.round(mins)} دقيقة</b>\n${h} × ${aName}\n🏆 ${esc(m.league)} · ${fmtKickoff(m.kickoff)}`);
        state.notified[`pre:${m.id}`] = now.getTime();
        log.pre = (log.pre || 0) + 1;
      }
    }

    // بداية الماتش
    if (m.state === 'in' && m.kickoff && !state.notified[`ko:${m.id}`] && inKick(m)) {
      const mins = (now.getTime() - new Date(m.kickoff).getTime()) / 60000;
      if (mins <= 25) {
        kickoffs.push({ text: `${h} × ${aName} — ${esc(m.league)}`, logo: m.home.logo || m.away.logo || '' });
        state.notified[`ko:${m.id}`] = now.getTime();
      }
    }

    // نهاية الشوط الأول
    if (inLive(m) && m.statusName === 'STATUS_HALFTIME' && !state.notified[`ht:${m.id}`]) {
      halves.push(`${h} <b>${m.home.score} - ${m.away.score}</b> ${aName} (${esc(m.league)})`);
      state.notified[`ht:${m.id}`] = now.getTime();
    }

    // أهداف / تغيّر النتيجة
    if (m.state === 'in') {
      const cur = `${m.home.score}:${m.away.score}`;
      const prev = state.scores[m.id];
      if (prev && prev !== cur && inLive(m)) {
        goals.push(`${esc(m.clock)} ${h} <b>${m.home.score} - ${m.away.score}</b> ${aName} (${esc(m.league)})`);
      }
      state.scores[m.id] = cur;
    }

    // النتيجة النهائية + الأهداف للمفضلة
    if (m.state === 'post' && a.ft && isFav(m) && !state.notified[`ft:${m.id}`]) {
      let scorers = [];
      try {
        const s = await fb.matchSummary(m.slug, m.id);
        scorers = s.events.filter((e) => /goal/i.test(e.type)).slice(0, 5);
      } catch {}
      const g = scorers.length ? '\n' + scorers.map((x) => `⚽ ${esc(x.clock)} ${esc(x.text.slice(0, 90))}`).join('\n') : '';
      const caption = `🏁 <b>خلصت</b>\n${h} <b>${m.home.score} - ${m.away.score}</b> ${aName}\n🏆 ${esc(m.league)}${g}`;
      if (!(await sendWithLogo(owner, m.home.logo || m.away.logo || '', caption))) await sendMessage(owner, caption);
      state.notified[`ft:${m.id}`] = now.getTime();
      delete state.scores[m.id];
      log.ft = (log.ft || 0) + 1;
    }
  }

  if (kickoffs.length === 1) {
    const k = kickoffs[0];
    const caption = `▶️ <b>بدأت</b>\n${k.text}`;
    if (!(await sendWithLogo(owner, k.logo, caption))) await sendMessage(owner, caption);
  } else if (kickoffs.length > 1) {
    await sendMessage(owner, `▶️ <b>بدأت ${kickoffs.length} ماتشات</b>\n${kickoffs.map((k) => `• ${k.text}`).join('\n')}`);
  }
  log.kickoff = kickoffs.length;

  if (goals.length === 1) {
    await sendMessage(owner, `⚽ <b>هدف!</b>\n${goals[0]}`);
  } else if (goals.length > 1) {
    await sendMessage(owner, `⚽ <b>${goals.length} أهداف</b>\n${goals.map((g) => `• ${g}`).join('\n')}`);
  }
  log.goals = goals.length;

  if (halves.length) {
    await sendMessage(owner, `⏸ <b>نهاية الشوط الأول</b>\n${halves.map((x) => `• ${x}`).join('\n')}`);
  }
  log.halftime = halves.length;

  // ٥) ملخص نتايج اليوم لكل الماتشات (رسالة واحدة في آخر اليوم)
  const today = ymd(now);
  const p = localParts(now);
  const finished = matches.filter((m) => m.state === 'post');
  const stillGoing = matches.some((m) => m.state === 'in' || m.state === 'pre');
  const recapDue = finished.length > 0 && (!stillGoing || p.hour >= 23);
  if (a.ft && recapDue && state.last_recap_day !== today) {
    const rest = finished.filter((m) => !isFav(m));
    if (rest.length) {
      await sendMessage(owner, `📋 <b>نتايج اليوم</b>\n${grouped(rest)}\n\n<i>${rest.length} ماتش · توقيت القاهرة</i>`);
      log.recap = rest.length;
    }
    state.last_recap_day = today;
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
      ? results.map((m) => `🏁 ${tn(m.home.name)} <b>${m.home.score} - ${m.away.score}</b> ${tn(m.away.name)}`).join('\n')
      : 'مفيش نتايج الأسبوع ده.'
  );
  lines.push('', '<b>الجاي</b>');
  lines.push(
    upcoming.length
      ? upcoming.slice(0, 10).map((m) => `🕒 ${fmtKickoff(m.kickoff)} · ${tn(m.home.name)} × ${tn(m.away.name)}`).join('\n')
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
    if (job === 'morning' || job === 'all') await morning(state, owner, log, now);
    if (job === 'pick' || job === 'all') await dailyPick(state, owner, log, now);
    if (job === 'alerts' || job === 'all') await matchAlerts(state, owner, log, now);
    if (job === 'digest' || job === 'all') await weeklyDigest(state, owner, log, now);

    const cutoff = now.getTime() - 3 * 86400000;
    for (const [k, v] of Object.entries(state.notified || {})) {
      if (typeof v === 'number' && v < cutoff) delete state.notified[k];
    }
    const changed = JSON.stringify(state) !== before;
    if (changed) await saveState(state);
    res.status(200).json({ ok: true, job, changed, ...log });
  } catch (e) {
    console.error('tick failed', e);
    res.status(500).json({ ok: false, error: e.message });
  }
}
