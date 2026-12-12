import { createSiteHandler, siteConfiguration, verifyInquiryRetry } from './site.mjs';

const publicHost = 'xcelsiortech.org';
const alertSender = 'contact@notifications.xcelsiortech.org';
const alertRetryMs = 5 * 60_000;

async function saveInquiry(database, id, inquiry, alertDueAt) {
  const { name, email, topic, details } = inquiry;
  const inserted = await database.prepare(`
    INSERT INTO contact_inquiries (id, received_at, name, email, topic, details, alert_due_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (id) DO NOTHING
    RETURNING id
  `).bind(id, new Date().toISOString(), name, email, topic, details, alertDueAt).first();

  if (!inserted) {
    const existing = await database.prepare(`
      SELECT name, email, topic, details FROM contact_inquiries WHERE id = ?
    `).bind(id).first();
    if (!existing) throw new Error('The inquiry could not be confirmed.');
    verifyInquiryRetry(existing, inquiry);
  }
}

async function deliverContactAlert(env, id) {
  const now = Date.now();
  const retryAt = now + alertRetryMs;
  try {
    const pending = await env.CONTACT_DB.prepare(`
      UPDATE contact_inquiries SET alert_due_at = ?
      WHERE id = ? AND alert_due_at <= ? AND alert_sent_at IS NULL
      RETURNING name, email, topic, details
    `).bind(retryAt, id, now).first();
    if (!pending) return;

    const { name, email, topic, details } = pending;
    await env.CONTACT_EMAIL.send({
      from: { email: alertSender, name: 'Xcelsior Tech Concierge' },
      to: env.XTS_CONTACT_ALERT_TO,
      subject: 'New Xcelsior contact inquiry',
      text: [
        `Reference: ${id}`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`,
        '',
        'Message:',
        details,
      ].join('\n'),
    });

    await env.CONTACT_DB.prepare(`
      UPDATE contact_inquiries SET alert_sent_at = ?, alert_due_at = NULL
      WHERE id = ? AND alert_due_at = ?
    `).bind(new Date().toISOString(), id, retryAt).run();
  } catch (error) {
    console.warn('Xcelsior contact alert will retry', { reference: id, code: error?.code });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === `www.${publicHost}` || (url.hostname === publicHost && url.protocol === 'http:')) {
      url.hostname = publicHost;
      url.protocol = 'https:';
      url.port = '';
      return Response.redirect(url, 308);
    }

    const config = siteConfiguration({ XTS_NOTEBOOK_SIGN_IN: env.XTS_NOTEBOOK_SIGN_IN });
    const alertsEnabled = Boolean(env.CONTACT_EMAIL && env.XTS_CONTACT_ALERT_TO);
    const handle = createSiteHandler(config, {
      async readAsset(path, request) {
        const asset = await env.ASSETS.fetch(new Request(new URL(path, request.url), { method: request.method }));
        if (!asset.ok) throw new Error('The public asset is unavailable.');
        return asset.body;
      },
      async saveInquiry(id, inquiry) {
        await saveInquiry(env.CONTACT_DB, id, inquiry, alertsEnabled ? Date.now() : null);
        if (alertsEnabled) ctx.waitUntil(deliverContactAlert(env, id));
      },
      async isLimited(key) {
        const { success } = await env.CONTACT_RATE_LIMIT.limit({ key });
        return !success;
      },
    });
    return handle(request, request.headers.get('CF-Connecting-IP') || 'unknown');
  },

  async scheduled(_event, env) {
    if (!env.CONTACT_EMAIL || !env.XTS_CONTACT_ALERT_TO) return;
    const { results } = await env.CONTACT_DB.prepare(`
      SELECT id FROM contact_inquiries
      WHERE alert_due_at <= ? AND alert_sent_at IS NULL
      ORDER BY alert_due_at LIMIT 10
    `).bind(Date.now()).all();
    await Promise.all(results.map(({ id }) => deliverContactAlert(env, id)));
  },
};
