require('dotenv').config();

const { PAGE, getAnnouncements } = require('./scraper');
const storage = require('./storage');
const { notify } = require('./notify');

async function check() {
  const items = await getAnnouncements();
  const seen = storage.load();
  const words = (process.env.WATCH || '')
    .split(',').map(w => w.trim().toLowerCase()).filter(Boolean);

  const matches = items.filter(a =>
    !(seen || []).includes(a.id) &&
    (!words.length || words.some(w => a.body.toLowerCase().includes(w))));

  if (seen === null) {
    await notify(`Monitor started. Found ${items.length} announcements.\n${PAGE}`);
  } else if (matches.length) {
    await notify(`${matches.length} new or updated announcement(s):\n` +
      `${matches.map(a => a.title).join('\n')}\n\n${PAGE}`);
  }

  if (seen !== null && !matches.length) {
    await notify(`✅ Checked ${items.length} announcements. Nothing new.`);
  }

  // Saved only after sending succeeds, so a failed message is retried
  storage.save([...new Set([...items.map(a => a.id), ...(seen || [])])]);
  console.log(new Date().toISOString(), `checked ${items.length}, matched ${matches.length}`);
}

const run = () => check().catch(err => {
  console.error(new Date().toISOString(), err.message);
  process.exitCode = 1;
});

if (process.argv.includes('--test')) {
  notify('Test message from your monitor')
    .then(() => console.log('Sent'))
    .catch(err => {
      console.error(err.message);
      process.exitCode = 1;
    });
} else {
  run();
  if (!process.argv.includes('--once')) {
    setInterval(run, 60 * 60 * 1000);
    require('./commands').listen();
  }
}