import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTestHarness } from 'wrangler';
import { navigation } from './pages.mjs';
import siteWorker from './worker.mjs';

async function localWorker(t) {
  const harness = createTestHarness({
    root: import.meta.dirname,
    workers: [{
      configPath: './wrangler.jsonc',
      vars: { XTS_OPENAI_MODEL: '', XTS_CONTACT_ALERT_TO: '' },
      secrets: { XTS_OPENAI_API_KEY: '' },
    }],
  });
  t.after(() => harness.close());
  await harness.listen();
  return harness.getWorker();
}

test('Cloudflare serves public pages and stores repeat-safe Contact receipts in D1', async t => {
  const worker = await localWorker(t);
  const { CONTACT_DB } = await worker.getEnv();

  const origin = 'https://xcelsiortech.org';
  const request = (path, options) => worker.fetch(origin + path, options);
  for (const path of ['/', ...navigation.map(([, route]) => route)]) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
    const html = await response.text();
    assert.match(html, /<h1\b/);
    assert.match(html, /Xcelsior Tech Concierge/);
    assert.doesNotMatch(html, /Xcelsior Tech Services|\bXTS\b/);
    if (path === '/') {
      assert.match(html, /href="tel:\+16087131537"[^>]*>Call Joshua — \(608\) 713-1537</);
      assert.match(html, /href="#pricing"/);
      assert.match(html, /id="pricing"/);
      assert.match(html, /id="fee-comparison"/);
      assert.match(html, /\$396/);
      assert.match(html, /\$600/);
      assert.match(html, /\$699\.96/);
      assert.match(html, /https:\/\/www\.att\.com\/legal\/terms\.ATTInternetConsumerFeeSchedule\.html/);
      assert.match(html, /Verizon Home Device Advisor/);
      assert.match(html, /T-Mobile Protection 360 HomeTech/);
      assert.match(html, /\$199\.99/);
      assert.match(html, /\$35\.99/);
      assert.match(html, /Unlimited tech-support calls/);
      assert.match(html, /id="callbar"/);
      assert.equal((html.match(/<details>/g) || []).length, 5);
      assert.match(html, /href="\/concierge\.css\?v=2"/);
    } else {
      assert.doesNotMatch(html, /href="\/concierge\.css/);
    }
  }

  const canonical = await request('/contact?topic=Other%20inquiry', { redirect: 'manual' });
  assert.equal(canonical.status, 308);
  assert.equal(canonical.headers.get('location'), '/Contact?topic=Other%20inquiry');
  const www = await worker.fetch('https://www.xcelsiortech.org/Contact?topic=Other%20inquiry', { redirect: 'manual' });
  assert.equal(www.status, 308);
  assert.equal(www.headers.get('location'), origin + '/Contact?topic=Other%20inquiry');
  const insecure = await worker.fetch('http://xcelsiortech.org/Contact', { redirect: 'manual' });
  assert.equal(insecure.status, 308);
  assert.equal(insecure.headers.get('location'), origin + '/Contact');

  for (const path of [
    '/site.css', '/concierge.css', '/site.js', '/assets/favicon.png', '/assets/xtc-mark.png', '/assets/warp-gate.webp',
    '/assets/concierge-living.webp', '/assets/concierge-training.webp', '/assets/concierge-mecha.webp',
    '/assets/bricolage-grotesque-latin.woff2', '/assets/public-sans-latin.woff2',
  ]) {
    assert.equal((await request(path, { method: 'HEAD' })).status, 200, path);
  }
  for (const path of ['/Clients/README.md', '/Inquiries', '/worker.mjs', '/wrangler.jsonc', '/assets/studio-control-room.webp']) {
    assert.equal((await request(path)).status, 404, path);
  }

  assert.match(await (await request('/Agent')).text(), /Live AI unavailable/);
  assert.equal((await request('/api/agent', { method: 'POST' })).status, 503);

  const contactPage = await (await request('/Contact')).text();
  const reference = contactPage.match(/name="requestId" value="([^"]+)"/)?.[1];
  assert.ok(reference, 'Contact page includes an inquiry reference');
  const draft = new URLSearchParams({
    requestId: reference,
    name: 'Example User',
    email: 'user@example.invalid',
    topic: 'Technology support',
    details: 'Synthetic Cloudflare test inquiry.',
  });
  const send = (source = origin) => request('/Contact', { method: 'POST', headers: { Origin: source }, body: draft });
  const stored = () => CONTACT_DB.prepare('SELECT id, name, email, topic, details FROM contact_inquiries').all();
  const expected = {
    id: reference,
    name: draft.get('name'),
    email: draft.get('email'),
    topic: draft.get('topic'),
    details: draft.get('details'),
  };

  assert.equal((await send('https://other.example')).status, 403);
  const unavailable = await send();
  assert.equal(unavailable.status, 500);
  const unsavedDraft = await unavailable.text();
  assert.match(unsavedDraft, /couldn’t save your message/);
  assert.doesNotMatch(unsavedDraft, /Inquiry received/);
  assert.ok(unsavedDraft.includes(draft.get('details')));

  await worker.applyD1Migrations('CONTACT_DB');
  assert.deepEqual((await stored()).results, []);

  for (const reply of await Promise.all([send(), send()])) {
    assert.equal(reply.status, 201);
    assert.ok((await reply.text()).includes(reference));
  }
  assert.deepEqual((await stored()).results, [expected]);

  draft.set('name', 'Changed User');
  const conflict = await send();
  assert.equal(conflict.status, 409);
  assert.ok(!(await conflict.text()).includes(reference));
  assert.deepEqual((await stored()).results, [expected]);
});

test('Contact alerts send all inquiry fields to the configured inbox after a failed send', async t => {
  const worker = await localWorker(t);
  const { CONTACT_DB } = await worker.getEnv();
  await worker.applyD1Migrations('CONTACT_DB');

  const recipient = 'alert-recipient@example.invalid';
  const sent = [];
  let attempts = 0;
  const env = {
    CONTACT_DB,
    XTS_CONTACT_ALERT_TO: recipient,
    CONTACT_RATE_LIMIT: { limit: async () => ({ success: true }) },
    CONTACT_EMAIL: {
      async send(message) {
        attempts += 1;
        if (attempts === 1) throw Object.assign(new Error('Synthetic mail failure'), { code: 'E_INTERNAL_SERVER_ERROR' });
        sent.push(message);
        return { messageId: 'synthetic-message-id' };
      },
    },
  };
  const pending = [];
  const context = { waitUntil: promise => pending.push(promise) };
  const drain = () => Promise.all(pending.splice(0));
  const runCron = async () => {
    await siteWorker.scheduled({ scheduledTime: Date.now() }, env, context);
    await drain();
  };
  const url = 'https://xcelsiortech.org/Contact';
  const page = await siteWorker.fetch(new Request(url), env, context);
  const reference = (await page.text()).match(/name="requestId" value="([^"]+)"/)?.[1];
  assert.ok(reference);

  const oldReference = crypto.randomUUID();
  await CONTACT_DB.prepare(`
    INSERT INTO contact_inquiries (id, received_at, name, email, topic, details) VALUES (?, ?, ?, ?, ?, ?)
  `).bind(oldReference, new Date().toISOString(), 'Older Inquiry', 'older@example.invalid', 'Other inquiry', 'Earlier inquiry.').run();

  const draft = new URLSearchParams({
    requestId: reference,
    name: 'Customer Name',
    email: 'customer@example.invalid',
    topic: 'Technology support',
    details: 'The printer stopped connecting to Wi-Fi.\nI already restarted it.',
  });
  const submit = () => siteWorker.fetch(new Request(url, { method: 'POST', body: draft }), env, context);
  const row = id => CONTACT_DB.prepare('SELECT alert_due_at, alert_sent_at FROM contact_inquiries WHERE id = ?').bind(id).first();

  for (const response of await Promise.all([submit(), submit()])) {
    assert.equal(response.status, 201);
    assert.ok((await response.text()).includes(reference));
  }
  await drain();
  assert.equal(attempts, 1);
  assert.deepEqual(sent, []);
  const pendingAlert = await row(reference);
  assert.ok(pendingAlert.alert_due_at > 0);
  assert.equal(pendingAlert.alert_sent_at, null);

  await CONTACT_DB.prepare('UPDATE contact_inquiries SET alert_due_at = 1 WHERE id = ?').bind(reference).run();
  await Promise.all([runCron(), runCron()]);
  assert.equal(attempts, 2);
  assert.equal(sent.length, 1);
  const [alert] = sent;
  assert.equal(alert.to, recipient);
  assert.deepEqual(alert.from, { email: 'contact@notifications.xcelsiortech.org', name: 'Xcelsior Tech Concierge' });
  assert.equal(alert.subject, 'New Xcelsior contact inquiry');
  assert.equal(alert.text, [
    `Reference: ${reference}`,
    `Name: ${draft.get('name')}`,
    `Email: ${draft.get('email')}`,
    `Topic: ${draft.get('topic')}`,
    '',
    'Message:',
    draft.get('details'),
  ].join('\n'));
  assert.deepEqual(await row(oldReference), { alert_due_at: null, alert_sent_at: null });
  const completedAlert = await row(reference);
  assert.equal(completedAlert.alert_due_at, null);
  assert.ok(completedAlert.alert_sent_at);

  assert.equal((await submit()).status, 201);
  await drain();
  await runCron();
  assert.equal(attempts, 2);
  assert.deepEqual(await row(reference), completedAlert);
});
