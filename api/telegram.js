import { timingSafeEqual } from 'node:crypto';
import { sendMessage, esc } from '../lib/tg.js';
import { getState, saveState, storageBackend } from '../lib/store.js';
import * as fb from '../lib/football.js';
import { clubAr, findClub } from '../data/clubs.js';
import { CATEGORIES, categoryFrom, pickFor, formatPick, catalogSize } from '../lib/entertainment.js';
import { ymd, ymdCompact, fmtTime, fmtKickoff, weekKey, localParts, TZ } from '../lib/time.js';

const ASK_CODE = '🔒 <b>البوت ده مقفول.</b>\nابعت كود التفعيل عشان نبدأ.';
const BAD_CODE = '❌ الكود غلط. جرب تاني.';
const NOT_YOU = '🔒 البوت ده خاص بصاحبه.';
const NO_SECRET = '⚠️ القفل مش متظبط على السيرفر (BOT_SECRET). كلّم اللي ظبط البوت.';

const HELP = `🤖 <b>Matchday &amp; Entertainment</b>

<b>الكورة</b>
/today — مباريات النهاردة
/live — الماتشات الشغالة دلوقتي
/next — المواعيد القادمة (٧ أيام)
/table eng — ترتيب دوري (eng, esp, ita, ger, fra, ucl, ksa, tur, caf, usa)
/fav add أرسنال — فريق مفضل
/fav — قايمة المفضلة
/digest — ملخص الأسبوع

<b>الترفيه</b>
/pick — اقتراح ترفيهي دلوقتي (كوميدي الأول)
/pick movie — فئة معينة (movie, series, anime, doc, video, music, book, game)

<b>البوت</b>
/alerts — حالة التنبيهات
/alerts on|off — كل التنبيهات
/alerts kickoff off|fav|big|all — مين يوصله «بدأت»
/alerts live fav|all — تحديثات اللايف (هدف/شوط)
/pause — يوقف تنبيهات اللايف بس
/resume — يرجّعها
/status — حالة البوت
/lock — يقفل البوت تاني (محتاج الكود)

<b>بيتبعت لوحده</b>
٩ الصبح: ماتشات النهاردة + اقتراح ترفيهي
٣ العصر و٩ بالليل: اقتراحين كمان — كوميدي الأول، ومن غير تكرار
قبل الماتش ٣٠ دقيقة، «بدأت»، أهداف ونهاية الشوط (للمفضلة)، النتيجة النهائية (للمفضلة)، وملخص نتايج اليوم في الآخر.

الأوقات كلها بتوقيت القاهرة.`;

function safeEqual(a, b) {
  const A = Buffer.from(String(a ?? ''));
  const B = Buffer.from(String(b ?? ''));
  if (!B.length || A.length !== B.length) return false;
  return timingSafeEqual(A, B);
}

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const cut = (t, max = 3900) => (t.length > max ? `${t.slice(0, max - 60)}\n\n<i>…القايمة طويلة، ضيّق البحث بأمر زي /today eng</i>` : t);

const tn = (name) => esc(clubAr(name));

function lineFor(m) {
  const h = tn(m.home.name);
  const a = tn(m.away.name);
  if (m.state === 'in') return `🔴 <b>${esc(m.clock || m.detail)}</b> · ${h} <b>${m.home.score} - ${m.away.score}</b> ${a}`;
  if (m.state === 'post') return `✅ ${h} <b>${m.home.score} - ${m.away.score}</b> ${a}`;
  return `🕒 <b>${fmtTime(m.kickoff)}</b> · ${h} × ${a}`;
}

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

async function cmdToday(arg) {
  const lg = fb.resolveLeague(arg);
  const slugs = lg ? [lg.slug] : fb.DEFAULT_SLUGS;
  const matches = await fb.matchesOn(slugs, ymdCompact());
  if (!matches.length) return `مفيش ماتشات النهاردة${lg ? ` في ${esc(lg.ar)}` : ' في الدوريات المتابعة'}.`;
  return `⚽ <b>ماتشات النهاردة</b> · ${esc(fmtKickoff(new Date().toISOString()).split('،')[0])}\n${grouped(matches)}\n\n<i>توقيت القاهرة</i>`;
}

async function cmdLive() {
  const matches = await fb.matchesOn(fb.DEFAULT_SLUGS, ymdCompact());
  const live = matches.filter((m) => m.state === 'in');
  if (!live.length) {
    const soon = matches.filter((m) => m.state === 'pre').slice(0, 5);
    const tail = soon.length ? `\n\nأقرب ماتشات:\n${soon.map(lineFor).join('\n')}` : '';
    return `😴 مفيش ماتش شغال دلوقتي في الدوريات المتابعة.${tail}`;
  }
  return `🔴 <b>شغال دلوقتي</b>\n${grouped(live)}`;
}

async function cmdNext(arg) {
  const lg = fb.resolveLeague(arg);
  const slugs = lg ? [lg.slug] : fb.DEFAULT_SLUGS;
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.now() + i * 86400000));
  const perDay = await Promise.all(days.map((d) => fb.matchesOn(slugs, ymdCompact(d)).catch(() => [])));
  const blocks = [];
  let count = 0;
  days.forEach((d, i) => {
    const list = perDay[i].filter((m) => m.state === 'pre');
    if (!list.length) return;
    const take = list.slice(0, 12);
    count += take.length;
    blocks.push(`\n📅 <b>${esc(fmtKickoff(d.toISOString()).split('،')[0])}</b>\n${take.map(lineFor).join('\n')}`);
  });
  if (!blocks.length) return `مفيش مواعيد قادمة${lg ? ` لـ${esc(lg.ar)}` : ''} في الأسبوع الجاي.`;
  return cut(`🗓 <b>المواعيد القادمة</b>${lg ? ` · ${esc(lg.ar)}` : ''}\n${blocks.join('\n')}\n\n<i>توقيت القاهرة · ${count} ماتش</i>`);
}

async function cmdTable(arg) {
  const lg = fb.resolveLeague(arg) || fb.LEAGUES[0];
  let rows;
  try {
    rows = await fb.standings(lg.slug);
  } catch (e) {
    return `مش قادر أجيب ترتيب ${esc(lg.ar)} دلوقتي (${esc(e.message)}).`;
  }
  if (!rows.length) return `مفيش ترتيب متاح لـ${esc(lg.ar)} دلوقتي.`;
  const lines = [`🏆 <b>ترتيب ${esc(lg.ar)}</b>`, ''];
  for (const r of rows.slice(0, 24)) {
    const gd = typeof r.gd === 'number' ? (r.gd > 0 ? `+${r.gd}` : String(r.gd)) : String(r.gd);
    lines.push(`${r.rank}. ${esc(clubAr(r.team))} — <b>${r.pts}</b> نقطة · ${r.played} ماتش · ${gd}`);
  }
  return lines.join('\n');
}

async function searchTeam(q) {
  const nq = norm(q);
  const lists = await Promise.all(fb.DEFAULT_SLUGS.map((s) => fb.teams(s).catch(() => [])));
  for (let i = 0; i < lists.length; i++) {
    const slug = fb.DEFAULT_SLUGS[i];
    const hit =
      lists[i].find((t) => norm(t.name) === nq) ||
      lists[i].find((t) => norm(t.name).includes(nq) || nq.includes(norm(t.name)));
    if (hit) return { name: hit.name, ar: clubAr(hit.name), slug };
  }
  return null;
}

async function cmdFav(state, args) {
  const sub = (args[0] || '').toLowerCase();
  const favs = state.favorites || [];
  const listText = () =>
    favs.length ? favs.map((f, i) => `${i + 1}. ${esc(f.ar)} (${esc(f.name)})`).join('\n') : 'مفيش فرق مفضلة لسه.';

  if (!args.length || sub === 'list') {
    return `⭐ <b>فرقك المفضلة</b>\n${listText()}\n\nللتعديل: <code>/fav add أرسنال</code> · <code>/fav del أرسنال</code> · <code>/fav clear</code>`;
  }
  if (sub === 'clear') {
    state.favorites = [];
    return 'تمسحوا كلهم.';
  }
  if (sub === 'add' || sub === 'del') {
    const name = args.slice(1).join(' ').trim();
    if (!name) return `اكتب اسم الفريق: <code>/fav ${sub} أرسنال</code>`;
    if (sub === 'del') {
      const before = favs.length;
      state.favorites = favs.filter((f) => !(norm(f.name).includes(norm(name)) || norm(f.ar).includes(norm(name))));
      if (state.favorites.length === before) return `مفيش فريق بالاسم ده في المفضلة.`;
      return `اتشال. المفضلة دلوقتي:\n${listText()}`;
    }
    const known = findClub(name);
    let team = known ? { name: known.en, ar: known.ar, slug: known.slug } : await searchTeam(name);
    if (!team) return `مش لاقي فريق اسمه «${esc(name)}» في الدوريات المتاحة. جرّب الاسم بالإنجليزي.`;
    if (favs.some((f) => norm(f.name) === norm(team.name))) return `${esc(team.ar)} موجود في المفضلة أصلاً.`;
    state.favorites = [...favs, team];
    return `✅ ضفت <b>${esc(team.ar)}</b> — هتوصلك تنبيهات ماتشاتهم.`;
  }
  return 'استخدم: /fav · /fav add <اسم> · /fav del <اسم> · /fav clear';
}

function cmdPick(arg) {
  const cat = categoryFrom(arg);
  if (arg && !cat) {
    return `مش عارف الفئة دي. المتاح: ${CATEGORIES.map((c) => `${c.key} (${c.ar})`).join(' · ')}`;
  }
  const item = pickFor(ymd(), { slot: 'cmd', categoryKey: cat });
  if (!item) return 'مفيش اقتراح متاح دلوقتي.';
  return `🎁 <b>اقتراح النهاردة</b>\n\n${formatPick(item)}`;
}

async function cmdDigest(state) {
  const favs = state.favorites || [];
  if (!favs.length) return 'ضيف فرقك المفضلة الأول: <code>/fav add أرسنال</code>';
  const slugs = [...new Set(favs.map((f) => f.slug).filter(Boolean))];
  const names = new Set(favs.map((f) => norm(f.name)));
  const past = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - i * 86400000));
  const future = Array.from({ length: 4 }, (_, i) => new Date(Date.now() + i * 86400000));
  const [pastRes, futRes] = await Promise.all([
    Promise.all(past.map((d) => fb.matchesOn(slugs, ymdCompact(d)).catch(() => []))),
    Promise.all(future.map((d) => fb.matchesOn(slugs, ymdCompact(d)).catch(() => []))),
  ]);
  const mine = (m) => names.has(norm(m.home.name)) || names.has(norm(m.away.name));
  const results = pastRes.flat().filter((m) => m.state === 'post' && mine(m));
  const upcoming = futRes.flat().filter((m) => m.state === 'pre' && mine(m));

  const lines = [`🗓 <b>ملخص الأسبوع</b> · ${esc(favs.map((f) => f.ar).join('، '))}`];
  lines.push('\n<b>نتايج الأسبوع</b>');
  lines.push(results.length ? results.map(lineFor).join('\n') : 'مفيش نتايج مسجلة لفرقك آخر ٧ أيام.');
  lines.push('\n<b>الجاي</b>');
  lines.push(upcoming.length ? upcoming.slice(0, 10).map((m) => `🕒 <b>${fmtKickoff(m.kickoff)}</b> · ${tn(m.home.name)} × ${tn(m.away.name)}`).join('\n') : 'مفيش ماتشات قريبة.');
  return cut(lines.join('\n'));
}

function alertsStatus(state) {
  const a = state.alerts || {};
  const sc = state.scope || {};
  const t = { off: 'مقفول', fav: 'المفضلة بس', big: 'الدوريات الكبيرة + المفضلة', all: 'كل الماتشات' };
  return [
    '🔔 <b>التنبيهات</b>',
    `• قبل الماتش ٣٠ دقيقة: ${a.pre ? '✅' : '❌'} (المفضلة)`,
    `• «بدأت»: ${a.kickoff ? '✅' : '❌'} — ${t[sc.kickoff] || sc.kickoff}`,
    `• هدف/نهاية شوط: ${a.goals ? '✅' : '❌'} — ${sc.live === 'all' ? 'كل الماتشات' : 'المفضلة بس'}${state.paused ? ' (موقوف مؤقتًا)' : ''}`,
    `• نتيجة نهائية + ملخص اليوم: ${a.ft ? '✅' : '❌'}`,
    '',
    'للتغيير: <code>/alerts kickoff off|fav|big|all</code> · <code>/alerts live fav|all</code> · <code>/alerts off</code>',
  ].join('\n');
}

function cmdStatus(state) {
  const a = state.alerts || {};
  return [
    '🔧 <b>حالة البوت</b>',
    `• التوكن: ${process.env.BOT_TOKEN ? 'متظبط ✅' : 'ناقص ❌'}`,
    `• القفل: ${process.env.BOT_SECRET ? 'متظبط ✅' : 'ناقص ❌'}`,
    `• التخزين: ${storageBackend()}`,
    `• مصدر الماتشات: ESPN (مجاني)`,
    `• كتالوج الترفيه: ${catalogSize()} عنوان`,
    `• المالك من: ${state.owner_since ? esc(new Date(state.owner_since).toISOString().slice(0, 10)) : '-'}`,
    `• الفرق المفضلة: ${state.favorites?.length ? esc(state.favorites.map((f) => f.ar).join('، ')) : 'مفيش'}`,
    `• التنبيهات: قبل الماتش ${a.pre ? '✅' : '❌'} · بدأت ${a.kickoff ? '✅' : '❌'} · أهداف/شوط ${a.goals ? '✅' : '❌'} · نتيجة نهائية ${a.ft ? '✅' : '❌'}`,
    `• نطاق «بدأت»: ${state.scope.kickoff} · نطاق اللايف: ${state.scope.live}`,
    `• آخر قايمة صباحية: ${state.last_morning_day || '-'}`,
    `• آخر اقتراح يومي: ${state.last_pick_day || '-'}`,
    `• التوقيت: ${TZ}`,
  ].join('\n');
}

async function handleOwner(state, chatId, text) {
  const [rawCmd, ...args] = text.split(/\s+/);
  const cmd = rawCmd.toLowerCase().replace(/@.*$/, '');

  switch (cmd) {
    case '/start':
    case '/help':
      return HELP;
    case '/today':
      return cmdToday(args.join(' '));
    case '/live':
      return cmdLive();
    case '/next':
      return cmdNext(args.join(' '));
    case '/table':
      return cmdTable(args.join(' '));
    case '/fav':
      return cmdFav(state, args);
    case '/pick':
      return cmdPick(args.join(' '));
    case '/digest':
      return cmdDigest(state);
    case '/status':
      return cmdStatus(state);
    case '/alerts': {
      const sub = (args[0] || '').toLowerCase();
      const val = (args[1] || '').toLowerCase();
      if (sub === 'on' || sub === 'off') {
        const v = sub === 'on';
        state.alerts = { pre: v, goals: v, ft: v, kickoff: v };
        return v ? '🔔 كل التنبيهات اتفعلت.' : '🔕 كل التنبيهات اتقفلت.';
      }
      if (sub === 'kickoff') {
        if (!['off', 'fav', 'big', 'all'].includes(val)) {
          return 'اختار: <code>/alerts kickoff off</code> · <code>fav</code> · <code>big</code> · <code>all</code>';
        }
        state.scope.kickoff = val;
        state.alerts.kickoff = val !== 'off';
        const t = { off: 'مقفول', fav: 'فرقك المفضلة بس', big: 'الدوريات الكبيرة (إنجلترا/إسبانيا/أبطال أوروبا) + المفضلة', all: 'كل الماتشات' };
        return `▶️ تنبيه «بدأت»: ${t[val]}`;
      }
      if (sub === 'live') {
        if (!['fav', 'all'].includes(val)) return 'اختار: <code>/alerts live fav</code> أو <code>all</code>';
        state.scope.live = val;
        return val === 'fav' ? '🔴 تحديثات اللايف (هدف/شوط) لفرقك المفضلة بس.' : '🔴 تحديثات اللايف لكل الماتشات.';
      }
      return alertsStatus(state);
    }
    case '/pause': {
      if (!state.paused) state.paused = { goals: state.alerts.goals, kickoff: state.alerts.kickoff };
      state.alerts.goals = false;
      state.alerts.kickoff = false;
      return '⏸ وقفت تنبيهات اللايف (بدأت / هدف / نهاية شوط). النتيجة النهائية وملخص اليوم لسه شغالين.\n<code>/resume</code> يرجّعهم.';
    }
    case '/resume': {
      const prev = state.paused || { goals: true, kickoff: true };
      state.alerts.goals = prev.goals !== false;
      state.alerts.kickoff = prev.kickoff !== false;
      state.paused = null;
      return '▶️ رجعت تنبيهات اللايف.';
    }
    case '/lock':
    case '/logout':
      state.owner_chat_id = null;
      state.owner_since = null;
      return '🔒 اتقفل. عشان ترجع ابعت الكود تاني.';
    default:
      if (cmd.startsWith('/')) return `أمر مش معروف.\n\n${HELP}`;
      return 'ابعت /help تشوف الأوامر.';
  }
}

async function handleUpdate(update) {
  const msg = update.message || update.edited_message || update.channel_post;
  if (!msg || !msg.chat) return;
  const chatId = String(msg.chat.id);
  const text = (msg.text || '').trim();
  if (!text) {
    await sendMessage(chatId, 'مش شايف نص. ابعت أمر زي /help');
    return;
  }

  const state = await getState();

  if (!state.owner_chat_id) {
    if (/^\/start/.test(text)) {
      await sendMessage(chatId, ASK_CODE);
      return;
    }
    const secret = process.env.BOT_SECRET || '';
    if (!secret) {
      await sendMessage(chatId, NO_SECRET);
      return;
    }
    if (safeEqual(text, secret)) {
      state.owner_chat_id = chatId;
      state.owner_since = new Date().toISOString();
      await saveState(state);
      await sendMessage(chatId, `✅ اتفعّل. الشات ده بقى المالك الوحيد.\n\n${HELP}`);
      return;
    }
    const now = Date.now();
    const att = state.attempts?.[chatId];
    const fresh = att && now - att.first < 3600 * 1000 ? att : { n: 0, first: now };
    fresh.n += 1;
    state.attempts = { ...(state.attempts || {}), [chatId]: fresh };
    await saveState(state);
    if (fresh.n <= 6) await sendMessage(chatId, BAD_CODE);
    return;
  }

  if (chatId !== String(state.owner_chat_id)) {
    await sendMessage(chatId, NOT_YOU);
    return;
  }

  if (safeEqual(text, process.env.BOT_SECRET || '')) {
    await sendMessage(chatId, 'أنت متحقق بالفعل ✅\n\n' + HELP);
    return;
  }

  const reply = await handleOwner(state, chatId, text);
  await saveState(state);
  if (reply) await sendMessage(chatId, cut(reply));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(200).json({ ok: true, endpoint: 'telegram-webhook' });
    return;
  }
  const secret = process.env.WEBHOOK_SECRET;
  if (secret) {
    const got = req.headers['x-telegram-bot-api-secret-token'] || '';
    if (!safeEqual(got, secret)) {
      res.status(401).json({ ok: false });
      return;
    }
  }
  let update = req.body;
  if (typeof update === 'string') {
    try { update = JSON.parse(update); } catch { update = null; }
  }
  if (!update) {
    res.status(200).json({ ok: true });
    return;
  }
  try {
    await handleUpdate(update);
  } catch (e) {
    console.error('update failed', e);
    try {
      const state = await getState();
      if (state.owner_chat_id) await sendMessage(state.owner_chat_id, `⚠️ حصل خطأ: <code>${esc(e.message)}</code>`);
    } catch {}
  }
  res.status(200).json({ ok: true });
}
