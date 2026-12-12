// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import worker, { RedditAutomationStore } from './reddit-automation-worker.mjs';

const origin = 'https://simoouahbi.github.io';
const secondaryOrigin = 'https://simoouahbighalinoa.github.io';
const sessionToken = 'test-reddit-session';
const encryptionKey = Buffer.alloc(32, 7).toString('base64');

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
    ALLOWED_ORIGINS: `${origin},${secondaryOrigin}`,
    FRONTEND_URL: origin,
    REDDIT_CLIENT_ID: 'test-reddit-app-id',
    REDDIT_CLIENT_SECRET: 'test-reddit-app-secret',
    REDDIT_ENCRYPTION_KEY: encryptionKey,
    REDDIT_STORE: {
      idFromName: (name) => name,
      get: () => ({ fetch: (request) => new RedditAutomationStore(ctx, env).fetch(request) }),
    },
    AI: {
      run: async () => ({ response: JSON.stringify({ title: 'A useful draft', selftext: 'Draft body.' }) }),
    },
    ...overrides,
  };
  return { env, ctx };
}

function apiRequest(path, { method = 'GET', body, token = sessionToken, headers = {} } = {}) {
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

async function grantSession(ctx, token = sessionToken, accountId = 'reddit-one') {
  const tokenHash = createHash('sha256').update(token).digest('hex');
  await ctx.storage.put(`reddit-session:${tokenHash}`, {
    accountId,
    expiresAt: Date.now() + 60_000,
  });
}

function oauthState(ctx, state, returnOrigin = origin) {
  return ctx.storage.put(`oauth-state:${state}`, {
    expiresAt: Date.now() + 60_000,
    redirectUri: 'https://worker.example/oauth/callback',
    returnOrigin,
  });
}

function sessionFromRedirect(response) {
  const redirect = new URL(response.headers.get('Location'));
  return {
    status: redirect.searchParams.get('reddit'),
    session: new URLSearchParams(redirect.hash.slice(1)).get('reddit-session'),
    origin: redirect.origin,
  };
}

test('health endpoint is public and reports the Reddit callback route', async () => {
  const response = await worker.fetch(new Request('https://worker.example/healthz'), {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    service: 'ECO Reddit automation',
    status: 'ok',
    callback: '/oauth/callback',
  });
});

test('API enforces allowed origins and answers preflight requests', async () => {
  const { env } = createEnvironment();
  const rejected = await worker.fetch(new Request('https://worker.example/api/reddit/status', {
    headers: { Origin: 'https://untrusted.example' },
  }), env);
  assert.equal(rejected.status, 403);

  const preflight = await worker.fetch(new Request('https://worker.example/api/reddit/settings', {
    method: 'OPTIONS',
    headers: { Origin: origin },
  }), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
});

test('OAuth start requires Reddit application credentials', async () => {
  const { env } = createEnvironment({ REDDIT_CLIENT_SECRET: '' });
  const response = await worker.fetch(apiRequest('/api/reddit/oauth/start', {
    method: 'POST',
    token: null,
  }), env);
  assert.equal(response.status, 503);
});

test('OAuth start returns a state-bound URL with identity and submit scopes', async () => {
  const { env, ctx } = createEnvironment();
  const response = await worker.fetch(apiRequest('/api/reddit/oauth/start', {
    method: 'POST',
    token: null,
  }), env);
  assert.equal(response.status, 200);
  const { authorizationUrl } = await response.json();
  const authorization = new URL(authorizationUrl);
  assert.equal(authorization.origin, 'https://www.reddit.com');
  assert.equal(authorization.pathname, '/api/v1/authorize');
  assert.equal(authorization.searchParams.get('scope'), 'identity submit');
  assert.equal(authorization.searchParams.get('duration'), 'permanent');
  assert.equal(authorization.searchParams.get('redirect_uri'), 'https://worker.example/oauth/callback');
  assert.ok(await ctx.storage.get(`oauth-state:${authorization.searchParams.get('state')}`));
});

test('OAuth stores and returns to the allowlisted site that started the connection', async () => {
  const { env, ctx } = createEnvironment();
  const response = await worker.fetch(apiRequest('/api/reddit/oauth/start', {
    method: 'POST',
    token: null,
    headers: { Origin: secondaryOrigin },
  }), env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), secondaryOrigin);
  const authorization = new URL((await response.json()).authorizationUrl);
  const state = authorization.searchParams.get('state');
  assert.equal((await ctx.storage.get(`oauth-state:${state}`)).returnOrigin, secondaryOrigin);

  const callback = await new RedditAutomationStore(ctx, env).fetch(new Request(
    `https://reddit-automation-store/oauth/callback?state=${state}&error=access_denied`,
  ));
  const destination = new URL(callback.headers.get('Location'));
  assert.equal(destination.origin, secondaryOrigin);
  assert.equal(destination.pathname, '/reddit-automation.html');
});

test('OAuth preserves the project-site path for a shared Pages origin', async () => {
  const { env, ctx } = createEnvironment();
  const returnPath = '/0661619230.github.io/reddit-automation.html';
  const response = await worker.fetch(apiRequest(
    `/api/reddit/oauth/start?return_path=${encodeURIComponent(returnPath)}`,
    {
      method: 'POST',
      token: null,
      headers: { Origin: secondaryOrigin },
    },
  ), env);
  assert.equal(response.status, 200);
  const authorization = new URL((await response.json()).authorizationUrl);
  const state = authorization.searchParams.get('state');
  assert.equal((await ctx.storage.get(`oauth-state:${state}`)).returnPath, returnPath);

  const callback = await new RedditAutomationStore(ctx, env).fetch(new Request(
    `https://reddit-automation-store/oauth/callback?state=${state}&error=access_denied`,
  ));
  const destination = new URL(callback.headers.get('Location'));
  assert.equal(destination.origin, secondaryOrigin);
  assert.equal(destination.pathname, returnPath);
});

test('OAuth rejects return paths that do not point to the Reddit Agent page', async () => {
  const { env } = createEnvironment();
  for (const returnPath of ['//evil.example/', '/other/reddit-automation.html']) {
    const response = await worker.fetch(apiRequest(
      `/api/reddit/oauth/start?return_path=${encodeURIComponent(returnPath)}`,
      { method: 'POST', token: null },
    ), env);
    assert.equal(response.status, 400);
  }
});

test('OAuth sessions, settings, and disconnects are isolated per Reddit account', async () => {
  const { env, ctx } = createEnvironment();
  await oauthState(ctx, 'reddit-one-state', secondaryOrigin);
  await oauthState(ctx, 'reddit-two-state');
  const originalFetch = globalThis.fetch;
  const publishedCalls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.hostname === 'www.reddit.com') {
      const body = new URLSearchParams(init.body);
      if (body.get('grant_type') === 'authorization_code') {
        const account = body.get('code').endsWith('one') ? 'one' : 'two';
        return Response.json({
          access_token: `access-${account}`,
          refresh_token: `refresh-${account}`,
        });
      }
      assert.equal(body.get('grant_type'), 'refresh_token');
      return Response.json({ access_token: 'refreshed-access-one' });
    }
    if (url.pathname === '/api/v1/me') {
      const isFirst = init.headers.Authorization === 'Bearer access-one';
      return Response.json({ name: isFirst ? 'RedditOne' : 'RedditTwo' });
    }
    if (url.pathname === '/api/submit') {
      publishedCalls.push({ url, init });
      return Response.json({
        json: { errors: [], data: { url: 'https://www.reddit.com/r/technology/comments/post-one' } },
      });
    }
    throw new Error(`Unexpected mocked Reddit endpoint: ${url}`);
  };

  try {
    const store = new RedditAutomationStore(ctx, env);
    const first = sessionFromRedirect(await store.fetch(new Request(
      'https://reddit-automation-store/oauth/callback?state=reddit-one-state&code=code-one',
    )));
    const second = sessionFromRedirect(await store.fetch(new Request(
      'https://reddit-automation-store/oauth/callback?state=reddit-two-state&code=code-two',
    )));
    assert.equal(first.status, 'connected');
    assert.equal(second.status, 'connected');
    assert.equal(first.origin, secondaryOrigin);
    assert.ok(first.session);
    assert.ok(second.session);
    assert.notEqual(first.session, second.session);

    const firstStatus = await worker.fetch(apiRequest('/api/reddit/status', { token: first.session }), env);
    const secondStatus = await worker.fetch(apiRequest('/api/reddit/status', { token: second.session }), env);
    assert.equal((await firstStatus.json()).username, 'RedditOne');
    assert.equal((await secondStatus.json()).username, 'RedditTwo');

    const firstSettings = await worker.fetch(apiRequest('/api/reddit/settings', {
      method: 'PUT',
      token: first.session,
      body: { subreddit: 'technology', time: '09:00', prompt: 'Write a useful post.', enabled: false },
    }), env);
    assert.equal(firstSettings.status, 200);
    assert.equal((await firstSettings.json()).subreddit, 'technology');
    assert.equal((await worker.fetch(apiRequest('/api/reddit/status', { token: second.session }), env)
      .then((response) => response.json())).subreddit, '');

    const publishResponse = await worker.fetch(apiRequest('/api/reddit/publish', {
      method: 'POST',
      token: first.session,
      body: { title: 'A reviewed post', selftext: 'Post content.' },
    }), env);
    assert.equal(publishResponse.status, 200);
    const published = await publishResponse.json();
    assert.equal(published.postUrl, 'https://www.reddit.com/r/technology/comments/post-one');
    assert.equal(JSON.stringify(published).includes('refresh-one'), false);
    assert.equal(publishedCalls.length, 1);
    assert.equal(publishedCalls[0].init.headers.Authorization, 'Bearer refreshed-access-one');

    const disconnected = await worker.fetch(apiRequest('/api/reddit/disconnect', {
      method: 'POST',
      token: first.session,
    }), env);
    assert.equal(disconnected.status, 200);
    assert.equal((await worker.fetch(apiRequest('/api/reddit/status', { token: second.session }), env)).status, 200);
    assert.equal(await store.readSettings('redditone').then((settings) => settings.connected), false);
    assert.equal(await store.readSettings('reddittwo').then((settings) => settings.connected), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('settings validation requires a valid subreddit and keeps automation disabled by default', async () => {
  const { env, ctx } = createEnvironment();
  await grantSession(ctx);
  await ctx.storage.put('reddit-settings:reddit-one', {
    connected: true,
    username: 'RedditOne',
  });
  const invalid = await worker.fetch(apiRequest('/api/reddit/settings', {
    method: 'PUT',
    body: { subreddit: 'r/', time: '09:07', prompt: '', enabled: true },
  }), env);
  assert.equal(invalid.status, 400);

  const response = await worker.fetch(apiRequest('/api/reddit/status'), env);
  assert.equal(response.status, 200);
  const settings = await response.json();
  assert.equal(settings.enabled, false);
  assert.equal(settings.connected, true);
});

test('preview returns a structured AI draft without publishing', async () => {
  const { env, ctx } = createEnvironment();
  await grantSession(ctx);
  env.AI.run = async (_model, input) => {
    assert.equal(input.messages[1].content, 'Draft an informative post.');
    return { response: JSON.stringify({ title: 'Preview title', selftext: 'Preview body.' }) };
  };
  const response = await worker.fetch(apiRequest('/api/reddit/preview', {
    method: 'POST',
    body: { prompt: 'Draft an informative post.' },
  }), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { title: 'Preview title', selftext: 'Preview body.' });
});
