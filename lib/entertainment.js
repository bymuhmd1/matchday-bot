import { CATALOG } from '../data/catalog.js';
import { esc } from './tg.js';

export const CATEGORIES = [
  { key: 'movie', ar: 'فيلم', icon: '🎬' },
  { key: 'series', ar: 'مسلسل', icon: '📺' },
  { key: 'anime', ar: 'أنيمي', icon: '🍥' },
  { key: 'doc', ar: 'وثائقي', icon: '🌍' },
  { key: 'video', ar: 'فيديو', icon: '▶️' },
  { key: 'music', ar: 'مزيكا', icon: '🎧' },
  { key: 'book', ar: 'كتاب', icon: '📚' },
  { key: 'game', ar: 'لعبة', icon: '🎮' },
];

const WATCHABLE = new Set(['movie', 'series', 'anime', 'doc']);

export function categoryFrom(text) {
  if (!text) return null;
  const q = String(text).trim().toLowerCase();
  const hit =
    CATEGORIES.find((c) => c.key === q) ||
    CATEGORIES.find((c) => c.ar.includes(q) || q.includes(c.ar)) ||
    CATEGORIES.find((c) => c.key.startsWith(q));
  return hit ? hit.key : null;
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// كوميدي الأول، وبعدين تنويع (مايتكررش نفس الفئة)، ومن غير تكرار لنفس العنوان.
export function pickFor(dateStr, opts = {}) {
  const { slot = 'day', used = [], avoidCats = [], categoryKey = null } = opts;

  if (categoryKey) {
    const fresh = CATALOG.filter((c) => c.cat === categoryKey && !used.includes(c.id));
    const all = CATALOG.filter((c) => c.cat === categoryKey);
    const pool = fresh.length ? fresh : all;
    if (!pool.length) return null;
    return pool[hash(`${dateStr}|${slot}|${categoryKey}`) % pool.length];
  }

  let pool = CATALOG.filter((c) => !used.includes(c.id));
  if (!pool.length) pool = CATALOG.slice();
  let narrowed = avoidCats.length ? pool.filter((c) => !avoidCats.includes(c.cat)) : pool;
  if (narrowed.length < 3) narrowed = pool;
  const comedy = narrowed.filter((c) => c.comedy);
  const finalPool = comedy.length ? comedy : narrowed;
  return finalPool[hash(`${dateStr}|${slot}`) % finalPool.length];
}

export function formatPick(item) {
  const cat = CATEGORIES.find((c) => c.key === item.cat);
  const lines = [
    `${cat?.icon || '🎁'} <b>${esc(item.ar)}</b> · ${esc(item.en)} (${item.year})`,
    '',
    esc(item.blurb),
    '',
    `🔗 <a href="${item.link}">مصدر وتفاصيل</a>`,
  ];
  if (WATCHABLE.has(item.cat) && item.watch) {
    lines.push(`📺 <a href="${item.watch}">متاح فين في مصر</a>`);
  }
  lines.push('', `<i>فئة: ${cat?.ar || item.cat}${item.comedy ? ' · كوميدي 😂' : ''}</i>`);
  return lines.join('\n');
}

export const catalogSize = () => CATALOG.length;
export const comedySize = () => CATALOG.filter((c) => c.comedy).length;
