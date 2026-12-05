import { storageBackend } from '../lib/store.js';
import { catalogSize } from '../lib/entertainment.js';

const COMMANDS = [
  ['/today', 'مباريات اليوم'],
  ['/live', 'الماتشات الشغالة دلوقتي بالنتيجة'],
  ['/next', 'المواعيد القادمة'],
  ['/table eng', 'ترتيب دوري (eng / esp / ita / ger / fra / ucl / ksa)'],
  ['/fav add أرسنال', 'تضيف فريق لمفضلاتك'],
  ['/pick', 'اقتراح ترفيهي للنهاردة'],
  ['/digest', 'ملخص الأسبوع'],
  ['/alerts off', 'تقفل التنبيهات'],
  ['/lock', 'تقفل البوت تاني'],
];

export default function handler(req, res) {
  const ready = Boolean(process.env.BOT_TOKEN);
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.status(200).send(`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Matchday Bot</title>
<style>
  :root { color-scheme: dark }
  body { margin:0; background:#0b0d0c; color:#e8ece9; font-family:system-ui,-apple-system,"Segoe UI",sans-serif; line-height:1.7 }
  main { max-width:640px; margin:0 auto; padding:48px 20px 64px }
  h1 { font-size:26px; margin:0 0 6px }
  .sub { color:#9aa39c; margin:0 0 28px }
  .pill { display:inline-block; padding:4px 12px; border-radius:999px; font-size:13px; background:${ready ? '#173318' : '#33231a'}; color:${ready ? '#b8f36b' : '#f0b072'}; border:1px solid ${ready ? '#2d5b2f' : '#5b4029'} }
  table { width:100%; border-collapse:collapse; margin-top:14px }
  td { padding:8px 0; border-bottom:1px solid #1d211e; vertical-align:top }
  td.k { width:150px; color:#b8f36b; font-family:ui-monospace,monospace; direction:ltr; text-align:left }
  ul { padding-inline-start:18px }
  li { margin:6px 0 }
  code { background:#161a17; padding:2px 6px; border-radius:6px; direction:ltr; display:inline-block }
  footer { margin-top:36px; color:#7c857e; font-size:13px }
</style></head><body><main>
<h1>Matchday &amp; Entertainment Bot</h1>
<p class="sub">بوت تليجرام للماتشات + اقتراح ترفيهي يومي</p>
<p><span class="pill">${ready ? 'جاهز — متوصل بتليجرام' : 'مستني توكن البوت (BOT_TOKEN)'}</span></p>
<table>
  <tr><td>الأوامر</td><td><ul>${COMMANDS.map(([c, d]) => `<li><code>${c}</code> — ${d}</li>`).join('')}</ul></td></tr>
  <tr><td>مصدر الماتشات</td><td>ESPN public endpoints (مجاني، من غير مفتاح)</td></tr>
  <tr><td>مصدر الترفيه</td><td>كتالوج داخلي ${catalogSize()} عنوان، كل واحد بلينك مصدر متحقق منه</td></tr>
  <tr><td>التخزين</td><td>${storageBackend()}</td></tr>
  <tr><td>القفل</td><td>كود تفعيل، والشات الوحيد المتحقق هو اللي بيوصله أي حاجة</td></tr>
</table>
<footer>الواجهة دي للفحص بس — البوت نفسه شغال على تليجرام.</footer>
</main></body></html>`);
}
