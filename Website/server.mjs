import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { link, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createSiteHandler, siteConfiguration, verifyInquiryRetry } from './site.mjs';

const defaultInbox = fileURLToPath(new URL('../Inquiries/', import.meta.url));

export function configuration(environment = process.env) {
  return {
    ...siteConfiguration(environment),
    inboxDir: resolve(environment.XTS_INQUIRY_DIR || defaultInbox),
  };
}

async function saveFileInquiry(inboxDir, requestId, inquiry) {
  await mkdir(inboxDir, { recursive: true, mode: 0o700 });
  const record = { reference: requestId, receivedAt: new Date().toISOString(), inquiry };
  const destination = resolve(inboxDir, `${requestId}.json`);
  const temporary = resolve(inboxDir, `.${randomUUID()}.tmp`);

  await writeFile(temporary, JSON.stringify(record, null, 2) + '\n', { mode: 0o600, flag: 'wx', flush: true });
  try {
    await link(temporary, destination);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const existing = JSON.parse(await readFile(destination, 'utf8'));
    verifyInquiryRetry(existing.inquiry, inquiry);
  } finally {
    await unlink(temporary);
  }
}

function createLimiter() {
  const entries = new Map();
  return (key, limit) => {
    const now = Date.now();
    const existing = entries.get(key);
    if (existing && existing.until > now) return ++existing.count > limit;
    if (entries.size >= 4096) {
      for (const [address, entry] of entries) if (entry.until <= now) entries.delete(address);
      if (entries.size >= 4096) return true;
    }
    entries.set(key, { count: 1, until: now + 5 * 60_000 });
    return false;
  };
}

export function createSiteServer(config = configuration(), fetcher = fetch) {
  const handle = createSiteHandler(config, {
    readAsset: path => readFile(new URL(`./public${path}`, import.meta.url)),
    saveInquiry: (requestId, inquiry) => saveFileInquiry(config.inboxDir, requestId, inquiry),
    isLimited: createLimiter(),
    fetcher,
  });

  return createServer({ requestTimeout: 40_000, headersTimeout: 15_000 }, async (request, response) => {
    const target = request.url?.startsWith('/') && !request.url.startsWith('//') ? request.url : '/404';
    const host = request.headers.host || 'localhost';
    const body = request.method === 'POST' ? Readable.toWeb(request, {
      strategy: { highWaterMark: request.readableHighWaterMark, size: chunk => chunk.length },
    }) : null;
    try {
      const result = await handle({
        method: request.method,
        url: `http://${host}${target}`,
        headers: new Headers(request.headers),
        body,
      }, request.socket.remoteAddress || '');
      if (response.destroyed) return;
      const content = result.body && Buffer.from(await result.arrayBuffer());
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(content ?? undefined);
    } finally {
      request.resume();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const host = process.env.XTS_HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 4173);
  const server = createSiteServer();
  server.listen(port, host, () => console.log(`Xcelsior Tech Concierge listening on ${host}:${server.address().port}`));
}
