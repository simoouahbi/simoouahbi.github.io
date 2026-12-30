// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import worker, { InstagramAutomationStore } from './instagram-automation-worker.mjs';

const origin = 'https://simoouahbi.github.io';
const secondaryOrigin = 'https://simoouahbighalinoa.github.io';
const additionalClientOrigins = [
  'https://0661619230.github.io',
  'https://ecosystem-0661619230.github.io',
];
const ownerSessionToken = 'test-instagram-owner-session';
const encryptionKey = Buffer.alloc(32, 9).toString('base64');

class MemoryStorage {
  values = new Map();

  async get(key) {
    const value = this.values.get(key);
    return value === undefined ? undefined : structuredClone(value);
  }

  async put(key, value) {
    this.values.set(key, structuredClone(value));
  }

  async delete(key) {
    return this.values.delete(key);
  }

  async list({ prefix = '' } = {}) {
    return new Map(
      [...this.values.entries()]
        .filter(([key]) => key.startsWith(prefix))
        .map(([key, value]) => [key, structuredClone(value)]),
    );
  }
}

function createEnvironment(overrides = {}) {
  const ctx = { storage: new MemoryStorage() };
  const env = {
    ALLOWED_ORIGINS: [origin, secondaryOrigin, ...additionalClientOrigins].join(','),
    FRONTEND_URL: origin,
    INSTAGRAM_CLIENT_ID: 'test-meta-app-id',
    INSTAGRAM_CLIENT_SECRET: 'test-meta-app-secret',
    INSTAGRAM_ENCRYPTION_KEY: encryptionKey,
    INSTAGRAM_GRAPH_API_VERSION: 'v27.0',
    INSTAGRAM_STORE: {
      idFromName: (name) => name,
      get: () => ({ fetch: (request) => new InstagramAutomationStore(ctx, env).fetch(request) }),
    },
    ...overrides,
  };
  return { env, ctx };
}

function apiRequest(path, { method = 'GET', body, token = ownerSessionToken, headers = {} } = {}) {
  return new Request(`https://worker.example${path}`, {
    method,
    headers: {
      Origin: origin,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function grantOwnerSession(ctx, token = ownerSessionToken, accountId = '42') {
  const tokenHash = createHash('sha256').update(token).digest('hex');
  await ctx.storage.put(`instagram-session:${tokenHash}`, {
    accountId,
    expiresAt: Date.now() + 60_000,
  });
}

function oauthState(ctx, state = 'valid-state', returnOrigin = origin) {
  return ctx.storage.put(`oauth-state:${state}`, {
    expiresAt: Date.now() + 60_000,
    redirectUri: 'https://worker.example/oauth/callback',
    returnOrigin,
  });
}

test('health endpoint is public and reports the Instagram callback route', async () => {
  const response = await worker.fetch(new Request('https://worker.example/healthz'), {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    service: 'ECO Instagram automation',
    status: 'ok',
    callback: '/oauth/callback',
  });
});

test('API enforces allowed origins and answers CORS preflight', async () => {
  const { env } = createEnvironment();
  const rejected = await worker.fetch(
    new Request('https://worker.example/api/instagram/status', {
      headers: { Origin: 'https://untrusted.example' },
    }),
    env,
  );
  assert.equal(rejected.status, 403);

  const preflight = await worker.fetch(
    new Request('https://worker.example/api/instagram/settings', {
      method: 'OPTIONS',
      headers: { Origin: origin },
    }),
    env,
  );
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
});

test('OAuth start accepts the remaining client site origins', async () => {
  const { env } = createEnvironment();
  for (const clientOrigin of additionalClientOrigins) {
    const response = await worker.fetch(
      apiRequest('/api/instagram/oauth/start', {
        method: 'POST',
        token: null,
        headers: { Origin: clientOrigin },
      }),
      env,
    );
    assert.equal(response.status, 200, clientOrigin);
  }
});

test('OAuth start requires Instagram application credentials', async () => {
  const missingCredentials = createEnvironment({ INSTAGRAM_CLIENT_SECRET: '' });
  const credentialsResponse = await worker.fetch(
    apiRequest('/api/instagram/oauth/start', {
      method: 'POST',
      token: null,
    }),
    missingCredentials.env,
  );
  assert.equal(credentialsResponse.status, 503);
});

test('OAuth start returns a state-bound Instagram Login authorization URL without Facebook login', async () => {
  const { env, ctx } = createEnvironment();
  const response = await worker.fetch(
    apiRequest('/api/instagram/oauth/start', {
      method: 'POST',
      token: null,
    }),
    env,
  );
  assert.equal(response.status, 200);
  const { authorizationUrl } = await response.json();
  const authorization = new URL(authorizationUrl);
  assert.equal(authorization.origin, 'https://www.instagram.com');
  assert.equal(authorization.pathname, '/oauth/authorize');
  assert.equal(authorization.searchParams.get('client_id'), 'test-meta-app-id');
  assert.equal(authorization.searchParams.get('response_type'), 'code');
  assert.equal(
    authorization.searchParams.get('scope'),
    'instagram_business_basic,instagram_business_content_publish',
  );
  assert.equal(authorization.searchParams.get('enable_fb_login'), 'false');
  assert.equal(authorization.searchParams.get('force_reauth'), 'true');
  assert.equal(authorization.searchParams.has('config_id'), false);
  assert.equal(
    authorization.searchParams.get('redirect_uri'),
    'https://worker.example/oauth/callback',
  );
  assert.ok(await ctx.storage.get(`oauth-state:${authorization.searchParams.get('state')}`));
});

test('OAuth stores and returns to the allowlisted site that started the connection', async () => {
  const { env, ctx } = createEnvironment();
  const response = await worker.fetch(
    apiRequest('/api/instagram/oauth/start', {
      method: 'POST',
      token: null,
      headers: { Origin: secondaryOrigin },
    }),
    env,
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), secondaryOrigin);
  const { authorizationUrl } = await response.json();
  const state = new URL(authorizationUrl).searchParams.get('state');
  assert.equal((await ctx.storage.get(`oauth-state:${state}`)).returnOrigin, secondaryOrigin);

  const callback = await new InstagramAutomationStore(ctx, env).fetch(
    new Request(`https://instagram-automation-store/oauth/callback?state=${state}&error=access_denied`),
  );
  const destination = new URL(callback.headers.get('Location'));
  assert.equal(destination.origin, secondaryOrigin);
  assert.equal(destination.pathname, '/instagram-automation.html');
});

test('OAuth preserves the project-site path for a shared Pages origin', async () => {
  const { env, ctx } = createEnvironment();
  const returnPath = '/0661619230.github.io/instagram-automation.html';
  const response = await worker.fetch(
    apiRequest(`/api/instagram/oauth/start?return_path=${encodeURIComponent(returnPath)}`, {
      method: 'POST',
      token: null,
      headers: { Origin: secondaryOrigin },
    }),
    env,
  );
  assert.equal(response.status, 200);
  const authorization = new URL((await response.json()).authorizationUrl);
  const state = authorization.searchParams.get('state');
  assert.equal((await ctx.storage.get(`oauth-state:${state}`)).returnPath, returnPath);

  const callback = await new InstagramAutomationStore(ctx, env).fetch(
    new Request(`https://instagram-automation-store/oauth/callback?state=${state}&error=access_denied`),
  );
  const destination = new URL(callback.headers.get('Location'));
  assert.equal(destination.origin, secondaryOrigin);
  assert.equal(destination.pathname, returnPath);
});

test('OAuth rejects return paths that do not point to the Instagram Agent page', async () => {
  const { env } = createEnvironment();
  for (const returnPath of ['//evil.example/', '/other/instagram-automation.html']) {
    const response = await worker.fetch(
      apiRequest(`/api/instagram/oauth/start?return_path=${encodeURIComponent(returnPath)}`, {
        method: 'POST',
        token: null,
      }),
      env,
    );
    assert.equal(response.status, 400);
  }
});

test('OAuth sessions and settings are isolated for each authorized Instagram account', async () => {
  const { env, ctx } = createEnvironment();
  await oauthState(ctx, 'account-one-state', secondaryOrigin);
  await oauthState(ctx, 'account-two-state');
  const originalFetch = globalThis.fetch;
  const tokenExchangeRequests = [];
  const longLivedTokenRequests = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.origin === 'https://api.instagram.com' && url.pathname === '/oauth/access_token') {
      const form = new URLSearchParams(init.body);
      tokenExchangeRequests.push({ url, init, form });
      const accountNumber = form.get('code').endsWith('one') ? 'one' : 'two';
      return Response.json({
        data: [{
          access_token: `short-token-${accountNumber}`,
          user_id: accountNumber === 'one' ? '42' : '84',
        }],
      });
    }
    if (url.origin === 'https://graph.instagram.com' && url.pathname === '/access_token') {
      longLivedTokenRequests.push(url);
      const accountNumber = url.searchParams.get('access_token').endsWith('one') ? 'one' : 'two';
      return Response.json({
        access_token: `long-token-${accountNumber}`,
        expires_in: 5_184_000,
      });
    }
    if (url.pathname === '/v27.0/me') {
      const firstAccount = init.headers.Authorization === 'Bearer long-token-one';
      return Response.json({
        data: [{
          user_id: firstAccount ? '42' : '84',
          username: firstAccount ? 'instagram-owner-one' : 'instagram-owner-two',
        }],
      });
    }
    throw new Error(`Unexpected mocked Instagram endpoint: ${url}`);
  };

  try {
    const store = new InstagramAutomationStore(ctx, env);
    const firstCallback = await store.fetch(
      new Request(
        'https://instagram-automation-store/oauth/callback?state=account-one-state&code=oauth-code-one',
      ),
    );
    const secondCallback = await store.fetch(
      new Request(
        'https://instagram-automation-store/oauth/callback?state=account-two-state&code=oauth-code-two',
      ),
    );
    const firstToken = new URLSearchParams(new URL(firstCallback.headers.get('Location')).hash.slice(1))
      .get('instagram-session');
    const secondToken = new URLSearchParams(new URL(secondCallback.headers.get('Location')).hash.slice(1))
      .get('instagram-session');
    assert.ok(firstToken);
    assert.ok(secondToken);
    assert.equal(tokenExchangeRequests.length, 2);
    assert.deepEqual(
      tokenExchangeRequests.map(({ init, form }) => [
        init.method,
        form.get('grant_type'),
        form.get('redirect_uri'),
      ]),
      [
        ['POST', 'authorization_code', 'https://worker.example/oauth/callback'],
        ['POST', 'authorization_code', 'https://worker.example/oauth/callback'],
      ],
    );
    assert.deepEqual(
      longLivedTokenRequests.map((url) => [
        url.searchParams.get('grant_type'),
        url.searchParams.get('client_secret'),
      ]),
      [
        ['ig_exchange_token', 'test-meta-app-secret'],
        ['ig_exchange_token', 'test-meta-app-secret'],
      ],
    );
    assert.deepEqual(
      longLivedTokenRequests.map((url) => url.searchParams.get('access_token')),
      ['short-token-one', 'short-token-two'],
    );
    assert.equal(new URL(firstCallback.headers.get('Location')).origin, secondaryOrigin);
    assert.notEqual(firstToken, secondToken);

    const firstSettings = await worker.fetch(
      apiRequest('/api/instagram/status', { token: firstToken }),
      env,
    );
    const secondSettings = await worker.fetch(
      apiRequest('/api/instagram/status', { token: secondToken }),
      env,
    );
    assert.equal((await firstSettings.json()).username, 'instagram-owner-one');
    assert.equal((await secondSettings.json()).username, 'instagram-owner-two');
    assert.equal(await store.readSettings('42').then((settings) => settings.authProvider), 'instagram_login');
    assert.ok(await store.readSettings('42').then((settings) => settings.tokenExpiresAt > Date.now()));

    const disconnected = await worker.fetch(
      apiRequest('/api/instagram/disconnect', { method: 'POST', token: firstToken }),
      env,
    );
    assert.equal(disconnected.status, 200);
    assert.equal(
      (await worker.fetch(apiRequest('/api/instagram/status', { token: secondToken }), env)).status,
      200,
    );
    assert.equal(await store.readSettings('42').then((settings) => settings.connected), false);
    assert.equal(await store.readSettings('84').then((settings) => settings.connected), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OAuth token failures log Meta error identifiers without credentials or messages', async () => {
  const { env, ctx } = createEnvironment();
  await oauthState(ctx);
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const logs = [];
  globalThis.fetch = async () =>
    Response.json(
      {
        error_type: 'OAuthException',
        error_message: 'Sensitive details should not be logged.',
        code: 190,
        error_subcode: 123,
        fbtrace_id: 'meta-trace-123',
      },
      { status: 400 },
    );
  console.error = (...args) => logs.push(args);

  try {
    const callback = await new InstagramAutomationStore(ctx, env).fetch(
      new Request(
        'https://instagram-automation-store/oauth/callback?state=valid-state&code=private-auth-code',
      ),
    );
    assert.match(callback.headers.get('Location'), /instagram=token_exchange_failed/);
    assert.deepEqual(logs, [
      [
        'Instagram authorization-code exchange failed.',
        400,
        {
          type: 'OAuthException',
          code: 190,
          subcode: 123,
          traceId: 'meta-trace-123',
        },
      ],
    ]);
    assert.doesNotMatch(JSON.stringify(logs), /private-auth-code|test-meta-app-secret|Sensitive details/);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }
});

test('settings endpoints require a session and daily schedules need multiple HTTPS images', async () => {
  const { env, ctx } = createEnvironment();
  const unauthorized = await worker.fetch(
    apiRequest('/api/instagram/status', { token: null }),
    env,
  );
  assert.equal(unauthorized.status, 401);

  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  const invalidTime = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['https://images.example/post.jpg'],
        time: '09:07',
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(invalidTime.status, 400);

  const insufficientImages = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['https://images.example/post.jpg'],
        time: '09:00',
        prompt: 'Write a useful caption.',
        enabled: true,
      },
    }),
    env,
  );
  assert.equal(insufficientImages.status, 400);
  assert.match((await insufficientImages.json()).error, /at least two image URLs/);

  const unsafeImage = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['http://images.example/post.jpg'],
        time: '09:00',
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(unsafeImage.status, 400);
});

test('manual publishing refreshes near-expiry tokens and does not expose tokens in status', async () => {
  const { env, ctx } = createEnvironment();
  await oauthState(ctx);
  const originalFetch = globalThis.fetch;
  const graphCalls = [];
  const refreshCalls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.origin === 'https://api.instagram.com' && url.pathname === '/oauth/access_token')
      return Response.json({ data: [{ access_token: 'short-token', user_id: '42' }] });
    if (url.origin === 'https://graph.instagram.com' && url.pathname === '/access_token')
      return Response.json({ access_token: 'instagram-long-token', expires_in: 5_184_000 });
    if (url.origin === 'https://graph.instagram.com' && url.pathname === '/refresh_access_token') {
      refreshCalls.push(url);
      return Response.json({
        access_token: 'instagram-refreshed-token',
        expires_in: 5_184_000,
      });
    }
    if (url.pathname === '/v27.0/me')
      return Response.json({ data: [{ user_id: '42', username: 'instagram-owner' }] });

    graphCalls.push({ url, init });
    if (url.pathname.endsWith('/content_publishing_limit'))
      return Response.json({ data: [{ quota_usage: 0 }] });
    if (url.pathname.endsWith('/media') && init.method === 'POST')
      return Response.json({ id: 'container-1' });
    if (url.pathname.endsWith('/container-1')) return Response.json({ status_code: 'FINISHED' });
    if (url.pathname.endsWith('/media_publish')) return Response.json({ id: 'published-media-1' });
    throw new Error(`Unexpected mocked Instagram endpoint: ${url}`);
  };

  try {
    const store = new InstagramAutomationStore(ctx, env);
    const callback = await store.fetch(
      new Request(
        'https://instagram-automation-store/oauth/callback?state=valid-state&code=oauth-code',
      ),
    );
    const returnUrl = new URL(callback.headers.get('Location'));
    const sessionToken = new URLSearchParams(returnUrl.hash.slice(1)).get('instagram-session');
    assert.ok(sessionToken);
    const settings = await store.readSettings('42');
    settings.tokenExpiresAt = Date.now() + 60 * 60 * 1000;
    await store.saveSettings('42', settings);

    const publishResponse = await worker.fetch(
      apiRequest('/api/instagram/publish', {
        method: 'POST',
        token: sessionToken,
        body: {
          imageUrl: 'https://images.example/first-post.jpg',
          caption: 'A reviewed caption for my first post.',
        },
      }),
      env,
    );
    assert.equal(publishResponse.status, 200);
    const published = await publishResponse.json();
    assert.equal(published.mediaId, 'published-media-1');
    assert.equal(published.settings.lastMediaId, 'published-media-1');
    assert.equal(JSON.stringify(published).includes('instagram-refreshed-token'), false);
    assert.equal(refreshCalls.length, 1);
    assert.equal(refreshCalls[0].searchParams.get('grant_type'), 'ig_refresh_token');
    assert.equal(refreshCalls[0].searchParams.get('access_token'), 'instagram-long-token');

    const createMediaCall = graphCalls.find(
      ({ url, init }) => url.pathname.endsWith('/media') && init.method === 'POST',
    );
    assert.ok(createMediaCall);
    assert.equal(createMediaCall.url.origin, 'https://graph.instagram.com');
    assert.equal(createMediaCall.init.headers.Authorization, 'Bearer instagram-refreshed-token');
    assert.ok(
      (await store.readSettings('42')).tokenExpiresAt > Date.now() + 7 * 24 * 60 * 60 * 1000,
    );
    assert.equal(
      new URLSearchParams(createMediaCall.init.body).get('image_url'),
      'https://images.example/first-post.jpg',
    );
    assert.equal(
      new URLSearchParams(createMediaCall.init.body).get('caption'),
      'A reviewed caption for my first post.',
    );

    const statusResponse = await worker.fetch(
      apiRequest('/api/instagram/status', { token: sessionToken }),
      env,
    );
    const statusBody = await statusResponse.text();
    assert.equal(statusResponse.status, 200);
    assert.equal(statusBody.includes('accessTokenEncrypted'), false);
    assert.equal(statusBody.includes('instagram-refreshed-token'), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
