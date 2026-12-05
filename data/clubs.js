// ESPN display names -> Arabic + the ESPN league slug that carries them.
export const CLUBS = [
  { en: 'Arsenal', ar: 'أرسنال', slug: 'eng.1' },
  { en: 'Chelsea', ar: 'تشيلسي', slug: 'eng.1' },
  { en: 'Liverpool', ar: 'ليفربول', slug: 'eng.1' },
  { en: 'Manchester City', ar: 'مانشستر سيتي', slug: 'eng.1' },
  { en: 'Manchester United', ar: 'مانشستر يونايتد', slug: 'eng.1' },
  { en: 'Tottenham Hotspur', ar: 'توتنهام', slug: 'eng.1' },
  { en: 'Newcastle United', ar: 'نيوكاسل', slug: 'eng.1' },
  { en: 'Aston Villa', ar: 'أستون فيلا', slug: 'eng.1' },
  { en: 'Brighton & Hove Albion', ar: 'برايتون', slug: 'eng.1' },
  { en: 'West Ham United', ar: 'وست هام', slug: 'eng.1' },
  { en: 'Everton', ar: 'إيفرتون', slug: 'eng.1' },
  { en: 'Real Madrid', ar: 'ريال مدريد', slug: 'esp.1' },
  { en: 'Barcelona', ar: 'برشلونة', slug: 'esp.1' },
  { en: 'Atletico Madrid', ar: 'أتلتيكو مدريد', slug: 'esp.1' },
  { en: 'Sevilla', ar: 'إشبيلية', slug: 'esp.1' },
  { en: 'Athletic Club', ar: 'أتلتيك بيلباو', slug: 'esp.1' },
  { en: 'Bayern Munich', ar: 'بايرن ميونخ', slug: 'ger.1' },
  { en: 'Borussia Dortmund', ar: 'دورتموند', slug: 'ger.1' },
  { en: 'Bayer Leverkusen', ar: 'باير ليفركوزن', slug: 'ger.1' },
  { en: 'RB Leipzig', ar: 'لايبزيج', slug: 'ger.1' },
  { en: 'Paris Saint-Germain', ar: 'باريس سان جيرمان', slug: 'fra.1' },
  { en: 'Marseille', ar: 'مارسيليا', slug: 'fra.1' },
  { en: 'Monaco', ar: 'موناكو', slug: 'fra.1' },
  { en: 'Juventus', ar: 'يوفنتوس', slug: 'ita.1' },
  { en: 'Inter Milan', ar: 'إنتر ميلان', slug: 'ita.1' },
  { en: 'AC Milan', ar: 'ميلان', slug: 'ita.1' },
  { en: 'Napoli', ar: 'نابولي', slug: 'ita.1' },
  { en: 'Roma', ar: 'روما', slug: 'ita.1' },
  { en: 'Lazio', ar: 'لاتسيو', slug: 'ita.1' },
  { en: 'Al Hilal', ar: 'الهلال', slug: 'ksa.1' },
  { en: 'Al Nassr', ar: 'النصر', slug: 'ksa.1' },
  { en: 'Al Ittihad', ar: 'الاتحاد', slug: 'ksa.1' },
  { en: 'Al Ahli', ar: 'الأهلي السعودي', slug: 'ksa.1' },
  { en: 'Al Ahly', ar: 'الأهلي المصري', slug: 'caf.champions' },
  { en: 'Zamalek', ar: 'الزمالك', slug: 'caf.champions' },
  { en: 'Pyramids', ar: 'بيراميدز', slug: 'caf.champions' },
  { en: 'Galatasaray', ar: 'غلطة سراي', slug: 'tur.1' },
  { en: 'Fenerbahce', ar: 'فنربخشة', slug: 'tur.1' },
  { en: 'Besiktas', ar: 'بشكتاش', slug: 'tur.1' },
  { en: 'Inter Miami', ar: 'إنتر ميامي', slug: 'usa.1' },
  { en: 'LA Galaxy', ar: 'لوس أنجلوس جالاكسي', slug: 'usa.1' },
];

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function clubAr(name) {
  const n = norm(name);
  const hit = CLUBS.find((c) => norm(c.en) === n) ||
    CLUBS.find((c) => n.includes(norm(c.en)) || norm(c.en).includes(n));
  return hit ? hit.ar : name;
}

export function findClub(query) {
  const q = norm(query);
  if (!q) return null;
  return (
    CLUBS.find((c) => norm(c.ar) === q || norm(c.en) === q) ||
    CLUBS.find((c) => norm(c.ar).includes(q) || norm(c.en).includes(q)) ||
    null
  );
}
