const UA = { 'user-agent': 'Mozilla/5.0' };
const SITE = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
const CORE = 'https://site.api.espn.com/apis/v2/sports/soccer';

export const LEAGUES = [
  { slug: 'eng.1', ar: 'الدوري الإنجليزي', keys: ['eng', 'انجلترا', 'إنجلترا', 'البريميرليج', 'premier'] },
  { slug: 'esp.1', ar: 'الدوري الإسباني', keys: ['esp', 'اسبانيا', 'إسبانيا', 'الليجا', 'laliga'] },
  { slug: 'ita.1', ar: 'الدوري الإيطالي', keys: ['ita', 'ايطاليا', 'إيطاليا', 'سيري', 'serie'] },
  { slug: 'ger.1', ar: 'الدوري الألماني', keys: ['ger', 'المانيا', 'ألمانيا', 'بوندسليجا', 'bundesliga'] },
  { slug: 'fra.1', ar: 'الدوري الفرنسي', keys: ['fra', 'فرنسا', 'ligue'] },
  { slug: 'uefa.champions', ar: 'دوري أبطال أوروبا', keys: ['ucl', 'champions', 'الأبطال', 'ابطال'] },
  { slug: 'uefa.europa', ar: 'الدوري الأوروبي', keys: ['uel', 'europa', 'الأوروبي'] },
  { slug: 'ksa.1', ar: 'الدوري السعودي', keys: ['ksa', 'السعودي', 'saudi'] },
  { slug: 'tur.1', ar: 'الدوري التركي', keys: ['tur', 'تركيا'] },
  { slug: 'caf.champions', ar: 'دوري أبطال أفريقيا', keys: ['caf', 'أفريقيا', 'افريقيا'] },
  { slug: 'usa.1', ar: 'الدوري الأمريكي', keys: ['usa', 'mls', 'أمريكا'] },
];

export const DEFAULT_SLUGS = ['eng.1', 'esp.1', 'ita.1', 'ger.1', 'fra.1', 'uefa.champions', 'ksa.1'];

export const leagueAr = (slug) => LEAGUES.find((l) => l.slug === slug)?.ar || slug;

export function resolveLeague(input) {
  if (!input) return null;
  const q = String(input).toLowerCase().trim();
  return (
    LEAGUES.find((l) => l.slug.toLowerCase() === q) ||
    LEAGUES.find((l) => l.keys.some((k) => q.includes(k.toLowerCase()) || k.toLowerCase().includes(q))) ||
    LEAGUES.find((l) => l.ar.includes(input.trim())) ||
    null
  );
}

async function jget(url, tries = 2) {
  let err;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(13000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      err = e;
      if (i + 1 < tries) await new Promise((r) => setTimeout(r, 350));
    }
  }
  throw new Error(`fetch failed: ${url} (${err?.message})`);
}

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export function normalize(e, slug) {
  const c = e.competitions?.[0] || {};
  const comp = c.competitors || [];
  const h = comp.find((x) => x.homeAway === 'home') || comp[0] || {};
  const a = comp.find((x) => x.homeAway === 'away') || comp[1] || {};
  const st = c.status || e.status || {};
  return {
    id: String(e.id),
    slug,
    league: leagueAr(slug),
    kickoff: e.date || c.date || null,
    state: st.type?.state || 'pre',
    statusName: st.type?.name || '',
    detail: st.type?.shortDetail || st.type?.detail || '',
    clock: st.displayClock || '',
    completed: Boolean(st.type?.completed),
    home: { id: h.team?.id || '', name: h.team?.displayName || h.team?.name || '?', score: num(h.score), logo: h.team?.logo || '' },
    away: { id: a.team?.id || '', name: a.team?.displayName || a.team?.name || '?', score: num(a.score), logo: a.team?.logo || '' },
    venue: e.venue?.fullName || c.venue?.fullName || '',
    link: `https://www.espn.com/soccer/match/_/gameId/${e.id}`,
  };
}

export async function scoreboard(slug, dates) {
  const q = dates ? `?dates=${dates}` : '';
  const d = await jget(`${SITE}/${slug}/scoreboard${q}`);
  return (d.events || []).map((e) => normalize(e, slug));
}

export async function matchesOn(slugs, dates) {
  const out = [];
  const results = await Promise.allSettled(slugs.map((s) => scoreboard(s, dates)));
  for (const r of results) if (r.status === 'fulfilled') out.push(...r.value);
  return out.sort((x, y) => new Date(x.kickoff || 0) - new Date(y.kickoff || 0));
}

export async function standings(slug) {
  const d = await jget(`${CORE}/${slug}/standings`);
  const groups = d.children?.length ? d.children : [d];
  const rows = [];
  for (const g of groups) {
    for (const en of g.standings?.entries || []) {
      const stats = {};
      for (const s of en.stats || []) stats[s.name] = s.value;
      rows.push({
        group: g.name || d.name || '',
        rank: stats.rank ?? rows.length + 1,
        team: en.team?.displayName || en.team?.name || '?',
        played: stats.gamesPlayed ?? stats.matchesPlayed ?? '-',
        wins: stats.wins ?? '-',
        draws: stats.ties ?? stats.draws ?? '-',
        losses: stats.losses ?? '-',
        gd: stats.goalDifference ?? stats.pointDifferential ?? '-',
        pts: stats.points ?? stats.pts ?? '-',
      });
    }
  }
  return rows;
}

export async function matchSummary(slug, id) {
  const d = await jget(`${SITE}/${slug}/summary?event=${id}`);
  const events = (d.keyEvents || []).map((k) => ({
    clock: k.clock?.displayValue || '',
    type: k.type?.text || '',
    text: k.text || '',
  }));
  const st = d.header?.competitions?.[0]?.status || {};
  return { events, state: st.type?.state || '', detail: st.type?.shortDetail || '' };
}

export async function teams(slug) {
  const d = await jget(`${SITE}/${slug}/teams`);
  const arr = d.sports?.[0]?.leagues?.[0]?.teams || [];
  return arr.map((t) => ({ id: t.team.id, name: t.team.displayName, abbr: t.team.abbreviation }));
}
