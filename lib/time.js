export const TZ = process.env.BOT_TZ || 'Africa/Cairo';
const AR = 'ar-EG-u-nu-latn';

const partsFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, weekday: 'short',
});

export function localParts(d = new Date()) {
  const p = {};
  for (const x of partsFmt.formatToParts(d)) p[x.type] = x.value;
  return {
    year: Number(p.year), month: Number(p.month), day: Number(p.day),
    hour: Number(p.hour === '24' ? 0 : p.hour), minute: Number(p.minute),
    weekday: p.weekday,
  };
}

export function ymd(d = new Date()) {
  const p = localParts(d);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

export function ymdCompact(d = new Date()) {
  const p = localParts(d);
  return `${p.year}${String(p.month).padStart(2, '0')}${String(p.day).padStart(2, '0')}`;
}

export function addDays(d, n) {
  const x = new Date(d.getTime());
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}

export function weekKey(d = new Date()) {
  const p = localParts(d);
  const t = new Date(Date.UTC(p.year, p.month - 1, p.day));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

const kickoffFmt = new Intl.DateTimeFormat(AR, {
  timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
});
const timeFmt = new Intl.DateTimeFormat(AR, { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat(AR, { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });

export const fmtKickoff = (iso) => (iso ? kickoffFmt.format(new Date(iso)) : '');
export const fmtTime = (iso) => (iso ? timeFmt.format(new Date(iso)) : '');
export const fmtDay = (d = new Date()) => dayFmt.format(d);
