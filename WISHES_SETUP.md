# Wishes & Duas — one-time setup (about 10 minutes)

The wishes wall saves every wish into a Google Sheet you own. After this setup it runs on its own:
guests post, wishes appear on the site, and the wall refreshes itself every 30 seconds.

## 1. Create the sheet
1. Go to <https://sheets.google.com> and create a blank spreadsheet.
2. Name it something like **Nikkah Wishes**.

## 2. Add the script
1. In the sheet, open **Extensions → Apps Script**.
2. Delete the code that is already there.
3. Open `google-apps-script/Code.gs` from this project, copy everything, and paste it in.
4. Click the **Save** icon.

## 3. Publish it as a web app
1. Click **Deploy → New deployment**.
2. Click the gear icon next to "Select type" and choose **Web app**.
3. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**.
5. Google asks for permission. Click **Authorize access**, choose your account.
   You will see "Google hasn't verified this app" — this is normal for your own script.
   Click **Advanced → Go to (project name) (unsafe) → Allow**.
6. Copy the **Web app URL** (it ends with `/exec`).

## 4. Connect it to the invitation
Open `src/config.js` and paste the link:

```js
wishesUrl: 'https://script.google.com/macros/s/XXXXXXXX/exec',
```

Rebuild / redeploy the site. Done — a **Wishes** tab appears in your sheet with the first wish.

## Day to day
- **Remove a wish:** delete its row in the **Wishes** tab. It disappears from the site within 30 seconds.
- **Fix a typo in a wish:** edit the cell; the site shows the new text.
- **Block more words:** add them to `BLOCKED_WORDS` at the top of the script, then
  **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**.
  (Editing this way keeps the same link, so you don't need to change `config.js`.)

## Built-in protection (automatic)
- Hidden spam-bot trap field
- Name up to 40 characters, wish up to 300
- Simple bad-word filter (on the site and again in the script)
- Text starting with `=`, `+`, `-`, `@` is stored as plain text, so it can't run as a spreadsheet formula
