const { getAnnouncements } = require('./scraper');

async function api(method, data) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TG_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`Telegram error: HTTP ${res.status}`);
  return (await res.json()).result;
}

async function buildList() {
  const words = (process.env.WATCH || '')
    .split(',').map(w => w.trim().toLowerCase()).filter(Boolean);
  const items = (await getAnnouncements()).filter(a =>
    !words.length || words.some(w => a.body.toLowerCase().includes(w)));

  if (!items.length) return 'No matching announcements right now.';
  return items.map((a, i) => `${i + 1}. ${a.title}`).join('\n').slice(0, 4000);
}

async function listen() {
  let offset = 0;
  console.log('Listening for /list');
  while (true) {
    try {
      const updates = await api('getUpdates', { offset, timeout: 30 });
      for (const u of updates) {
        offset = u.update_id + 1;
        const msg = u.message;
        // reply only to you
        if (!msg || String(msg.chat.id) !== process.env.TG_CHAT) continue;
        if (msg.text?.startsWith('/list')) {
          await api('sendMessage', { chat_id: msg.chat.id, text: await buildList() });
        }
      }
    } catch (err) {
      console.error(err.message);
      await new Promise(r => setTimeout(r, 5000));
    }
  }
}

module.exports = { listen };