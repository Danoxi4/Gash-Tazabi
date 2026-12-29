# Web alert bot
Checks the Ethiopian Airlines results page every hour and notifies you by Telegram and/or email.

## What to change
Only `.env` (copy it from `.env.example`). No code edits needed.

- Telegram: create a bot with @BotFather (`/newbot`), press Start in the bot, then open
  `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy the chat id.
- Email: turn on 2-Step Verification in your Google account, create an App password,
  and use it as GMAIL_APP_PASSWORD (not your normal password).
  A work or school account may not allow this.
- WATCH: for example `trainee,your full name`. Empty means everything.

## Run on your PC (Node 22 or newer)
    npm install
    copy .env.example .env      (macOS/Linux: cp)
    npm run test-notify
    npm start

`npm start` checks now and then hourly, while the window stays open.

## Host free on GitHub Actions (works with PC and phone off)
1. Create a new **private** repository on GitHub.
2. In this folder:

        git init
        git add .
        git commit -m "first version"
        git branch -M main
        git remote add origin https://github.com/YOUR_NAME/web-alert-bot.git
        git push -u origin main

   Check that `.env` is NOT uploaded.
3. Repository Settings > Secrets and variables > Actions: add the same names as in `.env`
   (only the ones you use).
4. Actions tab > check > Run workflow. You should get "Monitor started".

Notes: scheduled runs can be delayed by some minutes. If you ran it on your PC first,
`data/seen.json` is uploaded too, so there is no second "started" message.
To start over, delete `data/seen.json`.
