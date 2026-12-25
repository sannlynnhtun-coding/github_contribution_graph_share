const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getOptions, getMetadata, getContributions } = require('../lib/preview.cjs');
const share = require('../api/share.js');
const preview = require('../api/preview.js');

function captureResponse() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    end(body) { this.body = body; }
  };
}

test('shared URLs preserve valid usernames/themes and reject markup or malformed usernames', () => {
  assert.deepEqual(getOptions('/?user=%40octocat&theme=dracula').data, { user: 'octocat', theme: 'dracula' });
  assert.equal(getOptions('/?user=octocat&theme=constructor').data.theme, 'github');
  assert.equal(getOptions('/?user=octocat&theme=unknown').data.theme, 'github');
  for (const user of ['<script>', 'two--hyphens', '-leading', 'trailing-', 'a'.repeat(40)]) {
    assert.equal(getOptions(`/?user=${encodeURIComponent(user)}`).isSuccess, false);
  }
});

test('crawler HTML contains username-specific metadata and PNG URL before JavaScript runs', () => {
  const response = captureResponse();
  share({ url: '/?user=octocat&theme=winter' }, response);
  assert.equal(response.statusCode, 200);
  assert.match(response.headers['content-type'], /text\/html/);
  assert.match(response.body, /<title>@octocat&#39;s GitHub Contribution Graph<\/title>/);
  assert.match(response.body, /property="og:image" content="https:\/\/github-contribution-graph-share.vercel.app\/api\/preview\?user=octocat&amp;theme=winter"/);
  assert.match(response.body, /property="og:url" content="[^\"]*user=octocat&amp;theme=winter"/);
  assert.match(response.body, /name="twitter:card" content="summary_large_image"/);
  assert.match(response.body, /src="\/themes.js"/);
  assert.equal((response.body.match(/<title>/g) || []).length, 1);
  assert.ok(getMetadata({ user: 'octocat', theme: 'github' }).includes('og:image:alt'));
});

test('invalid usernames return 400 without querying the contribution provider', async () => {
  for (const handler of [share, preview]) {
    const response = captureResponse();
    await handler({ url: '/?user=%3Cscript%3E' }, response);
    assert.equal(response.statusCode, 400);
  }
});

test('provider failures and malformed data remain failures, including nonconsecutive dates', async context => {
  for (const result of [
    new Response('unavailable', { status: 503 }),
    Response.json({ contributions: [] }),
    Response.json({ contributions: [{ date: '2026-01-01', count: -1, level: 2 }] }),
    Response.json({ contributions: [
      { date: '2026-01-01', count: 1, level: 1 },
      { date: '2026-01-03', count: 1, level: 1 }
    ] })
  ]) {
    context.mock.method(globalThis, 'fetch', async () => result);
    assert.equal((await getContributions('octocat')).isSuccess, false);
    context.mock.restoreAll();
  }
  context.mock.method(globalThis, 'fetch', async () => { throw new DOMException('Timed out', 'TimeoutError'); });
  assert.match((await getContributions('octocat')).error, /timed out/);
});

test('preview returns a 1200 by 630 PNG and distinct artwork for each username/theme', async context => {
  context.mock.method(globalThis, 'fetch', async () => Response.json({
    contributions: Array.from({ length: 365 }, (_, index) => ({
      date: new Date(Date.UTC(2025, 0, 1 + index)).toISOString().slice(0, 10),
      count: index % 5,
      level: index % 5
    }))
  }));
  const first = captureResponse();
  await preview({ url: '/api/preview?user=octocat&theme=github' }, first);
  assert.equal(first.headers['content-type'], 'image/png');
  assert.equal(first.body.subarray(1, 4).toString(), 'PNG');
  assert.equal(first.body.readUInt32BE(16), 1200);
  assert.equal(first.body.readUInt32BE(20), 630);
  assert.match(first.headers['cache-control'], /s-maxage=3600/);
  const second = captureResponse();
  await preview({ url: '/api/preview?user=another-user&theme=dracula' }, second);
  assert.notDeepEqual(first.body, second.body);
});

test('unavailable live data still produces a PNG with a short retry cache', async context => {
  context.mock.method(globalThis, 'fetch', async () => new Response('unavailable', { status: 503 }));
  const response = captureResponse();
  await preview({ url: '/api/preview?user=octocat&theme=github' }, response);
  assert.equal(response.body.subarray(1, 4).toString(), 'PNG');
  assert.match(response.headers['cache-control'], /s-maxage=30/);
});
