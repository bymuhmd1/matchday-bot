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

export function pickFor(dateStr, categoryKey = null) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayIndex = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const cat = categoryKey || CATEGORIES[dayIndex % CATEGORIES.length].key;
  const pool = CATALOG.filter((c) => c.cat === cat);
  if (!pool.length) return null;
  const item = pool[hash(`${dateStr}|${cat}`) % pool.length];
  return item;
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
  lines.push('', `<i>فئة: ${cat?.ar || item.cat}</i>`);
  return lines.join('\n');
}

export const catalogSize = () => CATALOG.length;
