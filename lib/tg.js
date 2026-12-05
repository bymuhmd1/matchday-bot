const token = () => process.env.BOT_TOKEN;

export async function tgCall(method, payload = {}) {
  const t = token();
  if (!t) throw new Error('BOT_TOKEN is not set');
  const r = await fetch(`https://api.telegram.org/bot${t}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });
  const j = await r.json().catch(() => null);
  if (!j || !j.ok) throw new Error(`telegram ${method} failed: ${j?.description || `HTTP ${r.status}`}`);
  return j.result;
}

export const sendMessage = (chatId, text, extra = {}) =>
  tgCall('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra,
  });

export const sendPhoto = (chatId, photo, caption, extra = {}) =>
  tgCall('sendPhoto', {
    chat_id: chatId,
    photo,
    caption,
    parse_mode: 'HTML',
    ...extra,
  });

export const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
