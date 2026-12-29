async function telegram(message) {
  const { TG_TOKEN, TG_CHAT } = process.env;
  const res = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TG_CHAT, text: message.slice(0, 4000) }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Telegram error: HTTP ${res.status}`);
}

async function email(message) {
  const nodemailer = require('nodemailer');
  const { GMAIL_USER, GMAIL_APP_PASSWORD, EMAIL_TO } = process.env;
  const mailer = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
  });
  await mailer.sendMail({
    from: GMAIL_USER,
    to: EMAIL_TO || GMAIL_USER,
    subject: 'Ethiopian Airlines results monitor',
    text: message,
  });
}

async function notify(message) {
  const jobs = [];
  if (process.env.TG_TOKEN && process.env.TG_CHAT) jobs.push(telegram(message));
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) jobs.push(email(message));
  if (!jobs.length) throw new Error('Set up Telegram or Gmail in .env first.');
  await Promise.all(jobs);
}

module.exports = { notify };
