const { createHash } = require('node:crypto');

const PAGE = process.env.PAGE_URL ||
  'https://corporate.ethiopianairlines.com/AboutEthiopian/careers/results';

function parse(html) {
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

  // "Postion" is how the site spells it
  const header = /Posi?tion\s*:\s*((?:(?!Posi?tion\s*:).)*?)Location\s*:\s*((?:(?!Posi?tion\s*:).)*?)Announcement\s*:\s*((?:(?!Posi?tion\s*:).)*?)(?=Posi?tion\s*:)/g;
  const found = [...text.matchAll(header)];

  return found.map((m, i) => {
    const end = i + 1 < found.length ? found[i + 1].index : text.length;
    const body = text.slice(m.index, end);
    const id = createHash('sha256').update(body).digest('hex');
    return { id, body, title: `${m[1].trim()} - ${m[3].trim()}` };
  });
}

async function getAnnouncements() {
  const res = await fetch(PAGE, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`Page returned HTTP ${res.status}`);
  const items = parse(await res.text());
  if (!items.length) throw new Error('No announcements found. The page may have changed.');
  return items;
}

module.exports = { PAGE, parse, getAnnouncements };
