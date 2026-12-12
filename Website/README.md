# Website

Cloudflare Workers serves the public XTC site at `xcelsiortech.org`. The Worker saves Contact inquiries in D1 and can email the configured recipient the inquiry reference, name, email address, topic, and message after each successful submission.

## Local preview

Use Node.js 22 or later. Run these commands from `Website/`.

```sh
npm ci
npm test
npx wrangler d1 migrations apply CONTACT_DB --local
npx wrangler dev
```

Open `http://127.0.0.1:8787`. The checked-in configuration uses local D1 and leaves email alerts disabled. The tests simulate email delivery and retry behavior.

For a standalone Node preview, run `node server.mjs` and open `http://127.0.0.1:4173`. This preview stores inquiry files in `Inquiries/` beside `Website/` by default. Set `XTS_INQUIRY_DIR` to choose a different private location.

## Cloudflare deployment

Use an ignored `wrangler.production.jsonc` file in `Website/` for the production Worker. Start with the checked-in configuration and use the production Worker name, account ID, and `CONTACT_DB` database name and ID. Add `xcelsiortech.org` and `www.xcelsiortech.org` as custom domains. Cloudflare manages HTTPS. Keep Cloudflare credentials and app keys in Doppler.

To enable Contact alerts, configure `XTS_CONTACT_ALERT_TO` and a `CONTACT_EMAIL` send binding restricted to the same verified destination. The Worker sends from `contact@notifications.xcelsiortech.org`. Configure a five-minute cron trigger (`*/5 * * * *`) so that pending alerts can retry.

```sh
npx wrangler d1 migrations apply CONTACT_DB --remote --config wrangler.production.jsonc
npx wrangler deploy --dry-run --config wrangler.production.jsonc
npx wrangler deploy --config wrangler.production.jsonc
```

Over HTTPS, verify the homepage and `/Contact`, the `www` redirect, and one synthetic inquiry receipt. Match the test receipt to the saved D1 record and confirm its alert reached the configured inbox.

## Agent and notebook

The Worker serves guided Agent topics. The standalone Node preview can use `XTS_OPENAI_API_KEY` and `XTS_OPENAI_MODEL` for live chat. Inject the key from Doppler. Live chat requires user consent, keeps recent turns in the browser tab, and requests `store: false` for API calls.

Set `XTS_NOTEBOOK_SIGN_IN` only after verifying the separate BlackHole notebook and its recovery flow.
