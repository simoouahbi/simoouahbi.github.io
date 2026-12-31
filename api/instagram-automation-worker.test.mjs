// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { createCipheriv, createHash } from 'node:crypto';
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
    INSTAGRAM_CONFIG_ID: 'test-unified-login-config',
    INSTAGRAM_ENCRYPTION_KEY: encryptionKey,
    INSTAGRAM_GRAPH_API_VERSION: 'v27.0',
    PUBLIC_WORKER_ORIGIN: 'https://worker.example',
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

  const missingConfiguration = createEnvironment({ INSTAGRAM_CONFIG_ID: '' });
  const configurationResponse = await worker.fetch(
    apiRequest('/api/instagram/oauth/start', {
      method: 'POST',
      token: null,
    }),
    missingConfiguration.env,
  );
  assert.equal(configurationResponse.status, 503);
});

test('OAuth start requests Unified Login and prompts for Instagram or Facebook login', async () => {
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
  assert.equal(authorization.origin, 'https://www.facebook.com');
  assert.equal(authorization.pathname, '/dialog/oauth');
  assert.equal(authorization.searchParams.get('client_id'), 'test-meta-app-id');
  assert.equal(authorization.searchParams.get('config_id'), 'test-unified-login-config');
  assert.equal(authorization.searchParams.get('prompt'), 'login');
  assert.equal(authorization.searchParams.get('display'), 'popup');
  assert.equal(authorization.searchParams.get('response_type'), 'code');
  assert.equal(authorization.searchParams.has('scope'), false);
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
    new Request(
      `https://instagram-automation-store/oauth/callback?state=${state}&error=access_denied`,
    ),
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
    new Request(
      `https://instagram-automation-store/oauth/callback?state=${state}&error=access_denied`,
    ),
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

test('Unified Login stores isolated sessions and settings for each Instagram account', async () => {
  const { env, ctx } = createEnvironment();
  await oauthState(ctx, 'account-one-state', secondaryOrigin);
  await oauthState(ctx, 'account-two-state');
  const originalFetch = globalThis.fetch;
  const tokenExchangeRequests = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (
      url.origin === 'https://graph.facebook.com' &&
      url.pathname === '/v27.0/oauth/access_token'
    ) {
      tokenExchangeRequests.push(url);
      const accountNumber = url.searchParams.get('code').endsWith('one') ? 'one' : 'two';
      return Response.json({
        access_token: `business-token-${accountNumber}`,
        expires_in: 5_184_000,
      });
    }
    if (url.pathname === '/v27.0/me') {
      const firstAccount = init.headers.Authorization === 'Bearer business-token-one';
      return Response.json({
        client_business_id: firstAccount ? 'business-one' : 'business-two',
      });
    }
    if (url.pathname === '/v27.0/me/assigned_instagram_accounts') {
      const firstAccount = init.headers.Authorization === 'Bearer business-token-one';
      return Response.json({
        data: [
          {
            id: firstAccount ? '42' : '84',
            username: firstAccount ? 'instagram-owner-one' : 'instagram-owner-two',
            profile_picture_url: `https://cdn.instagram.example/${firstAccount ? 'one' : 'two'}.jpg`,
          },
        ],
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
    const firstToken = new URLSearchParams(
      new URL(firstCallback.headers.get('Location')).hash.slice(1),
    ).get('instagram-session');
    const secondToken = new URLSearchParams(
      new URL(secondCallback.headers.get('Location')).hash.slice(1),
    ).get('instagram-session');
    assert.ok(firstToken);
    assert.ok(secondToken);
    assert.equal(tokenExchangeRequests.length, 2);
    assert.deepEqual(
      tokenExchangeRequests.map((url) => [
        url.searchParams.get('client_id'),
        url.searchParams.get('client_secret'),
        url.searchParams.get('code'),
        url.searchParams.get('redirect_uri'),
      ]),
      [
        [
          'test-meta-app-id',
          'test-meta-app-secret',
          'oauth-code-one',
          'https://worker.example/oauth/callback',
        ],
        [
          'test-meta-app-id',
          'test-meta-app-secret',
          'oauth-code-two',
          'https://worker.example/oauth/callback',
        ],
      ],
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
    assert.equal(
      await store.readSettings('42').then((settings) => settings.authProvider),
      'unified_login',
    );
    assert.ok(
      await store.readSettings('42').then((settings) => settings.tokenExpiresAt > Date.now()),
    );

    const firstPublicStatus = await worker.fetch(
      apiRequest('/api/instagram/public-status', {
        token: null,
        headers: { Origin: secondaryOrigin },
      }),
      env,
    );
    assert.deepEqual(await firstPublicStatus.json(), {
      connected: true,
      username: 'instagram-owner-one',
      avatarUrl: 'https://cdn.instagram.example/one.jpg',
    });
    const secondPublicStatus = await worker.fetch(
      apiRequest('/api/instagram/public-status', { token: null }),
      env,
    );
    assert.deepEqual(await secondPublicStatus.json(), {
      connected: true,
      username: 'instagram-owner-two',
      avatarUrl: 'https://cdn.instagram.example/two.jpg',
    });
    const unrelatedPublicStatus = await worker.fetch(
      apiRequest('/api/instagram/public-status', {
        token: null,
        headers: { Origin: additionalClientOrigins[0] },
      }),
      env,
    );
    assert.deepEqual(await unrelatedPublicStatus.json(), {
      connected: false,
      username: null,
      avatarUrl: null,
    });

    const disconnected = await worker.fetch(
      apiRequest('/api/instagram/disconnect', { method: 'POST', token: firstToken }),
      env,
    );
    assert.equal(disconnected.status, 200);
    const disconnectedPublicStatus = await worker.fetch(
      apiRequest('/api/instagram/public-status', {
        token: null,
        headers: { Origin: secondaryOrigin },
      }),
      env,
    );
    assert.deepEqual(await disconnectedPublicStatus.json(), {
      connected: false,
      username: null,
      avatarUrl: null,
    });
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
        'Meta authorization-code exchange failed.',
        400,
        {
          type: 'OAuthException',
          code: 190,
          subcode: 123,
          traceId: 'meta-trace-123',
        },
      ],
    ]);
    assert.doesNotMatch(
      JSON.stringify(logs),
      /private-auth-code|test-meta-app-secret|Sensitive details/,
    );
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }
});

test('settings endpoints require a session and manual post schedules require an image per slot', async () => {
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
        time: '24:00',
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(invalidTime.status, 400);

  const missingPostImage = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['https://images.example/post.jpg'],
        time: '09:00',
        prompt: 'Write a useful caption.',
        enabled: true,
        dailyImageGeneration: false,
      },
    }),
    env,
  );
  assert.equal(missingPostImage.status, 400);
  assert.match((await missingPostImage.json()).error, /Assign different media/);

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

  const duplicateTimes = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['https://images.example/post-one.jpg', 'https://images.example/post-two.jpg'],
        scheduleTimes: ['09:00', '09:00'],
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(duplicateTimes.status, 400);

  const tooManyTimes = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['https://images.example/post-one.jpg', 'https://images.example/post-two.jpg'],
        scheduleTimes: [
          '00:00',
          '02:00',
          '04:00',
          '06:00',
          '08:00',
          '10:00',
          '12:00',
          '14:00',
          '16:00',
          '18:00',
          '20:00',
        ],
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(tooManyTimes.status, 400);

  const validTimes = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['https://images.example/post-one.jpg', 'https://images.example/post-two.jpg'],
        scheduleTimes: ['09:01', '12:34', '15:59', '18:00', '21:45'],
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(validTimes.status, 200);
  assert.deepEqual((await validTimes.json()).scheduleTimes, [
    '09:01',
    '12:34',
    '15:59',
    '18:00',
    '21:45',
  ]);
});

test('settings save per-post dates and allow the same time on different dates', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  const schedulePosts = [
    {
      id: 'dated-one',
      date: '2099-01-04',
      time: '09:07',
      imageUrl: '',
      caption: '',
      imagePrompt: 'A bright circuit board.',
    },
    {
      id: 'dated-two',
      date: '2099-01-05',
      time: '09:07',
      imageUrl: '',
      caption: '',
      imagePrompt: 'A friendly robot.',
    },
  ];
  const response = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: [],
        schedulePosts,
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(response.status, 200);
  assert.deepEqual(
    (await response.json()).schedulePosts.map(({ date, time }) => ({ date, time })),
    schedulePosts.map(({ date, time }) => ({ date, time })),
  );

  const invalidDate = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: [],
        schedulePosts: [{ ...schedulePosts[0], date: '2027-02-30' }],
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(invalidDate.status, 400);

  const pastDate = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: [],
        schedulePosts: [{ ...schedulePosts[0], date: '2000-01-01' }],
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(pastDate.status, 400);
});

test('settings save ten distinct scheduled posts with individual images and captions', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  const schedulePosts = Array.from({ length: 10 }, (_, index) => ({
    id: `post-${index + 1}`,
    time: `${String(index + 9).padStart(2, '0')}:00`,
    date: index === 0 ? '2099-01-15' : null,
    imageUrl: `https://images.example/post-${index + 1}.jpg`,
    title: 'T'.repeat(150),
    description: 'D'.repeat(1600),
    hashtags: 'H'.repeat(600),
    altText: 'A'.repeat(1000),
    caption: 'C'.repeat(2200),
    imagePrompt: 'I'.repeat(2048),
  }));
  const response = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: schedulePosts.map(({ imageUrl }) => imageUrl),
        schedulePosts,
        prompt: 'Write a useful caption.',
        enabled: true,
        dailyImageGeneration: false,
      },
    }),
    env,
  );
  assert.equal(response.status, 200);
  const saved = await response.json();
  assert.equal(saved.schedulePosts.length, 10);
  assert.equal(new Set(saved.schedulePosts.map(({ id }) => id)).size, 10);
  assert.equal(new Set(saved.schedulePosts.map(({ time }) => time)).size, 10);
  assert.equal(new Set(saved.schedulePosts.map(({ imageUrl }) => imageUrl)).size, 10);
  assert.deepEqual(
    saved.schedulePosts.map(({ caption }) => caption),
    schedulePosts.map(({ caption }) => caption),
  );
  assert.equal(saved.schedulePosts[0].title, schedulePosts[0].title);
  assert.equal(saved.schedulePosts[0].description, schedulePosts[0].description);
  assert.equal(saved.schedulePosts[0].hashtags, schedulePosts[0].hashtags);
  assert.equal(saved.schedulePosts[0].altText, schedulePosts[0].altText);
  assert.equal(saved.schedulePosts[0].date, '2099-01-15');
  assert.ok(saved.schedulePosts.slice(1).every(({ date }) => date === null));
  const persisted = await worker.fetch(apiRequest('/api/instagram/status'), env);
  assert.deepEqual((await persisted.json()).schedulePosts, saved.schedulePosts);
});

test('settings reject composed post details that exceed Instagram caption limits', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  const response = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: ['https://images.example/post.jpg'],
        prompt: 'Write a useful caption.',
        enabled: false,
        dailyImageGeneration: false,
        schedulePosts: [
          {
            id: 'long-caption',
            time: '09:00',
            imageUrl: 'https://images.example/post.jpg',
            title: 'T'.repeat(150),
            description: 'D'.repeat(1600),
            hashtags: 'H'.repeat(600),
            caption: '',
            imagePrompt: 'A photo.',
          },
        ],
      },
    }),
    env,
  );
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Caption must contain 1 to 2200 characters/);
});

test('removing an image immediately persists its removal and clears its assigned post', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
    imageUrls: ['https://images.example/keep.jpg', 'https://images.example/remove.jpg'],
    schedulePosts: [
      {
        id: 'keep',
        time: '09:00',
        imageUrl: 'https://images.example/keep.jpg',
        caption: '',
        imagePrompt: 'A hardware render.',
      },
      {
        id: 'remove',
        time: '10:00',
        imageUrl: 'https://images.example/remove.jpg',
        caption: '',
        imagePrompt: 'A mascot render.',
      },
    ],
  });
  const response = await worker.fetch(
    apiRequest('/api/instagram/media', {
      method: 'DELETE',
      body: { imageUrl: 'https://images.example/remove.jpg' },
    }),
    env,
  );
  assert.equal(response.status, 200);
  const saved = await response.json();
  assert.deepEqual(saved.imageUrls, ['https://images.example/keep.jpg']);
  assert.equal(saved.schedulePosts[1].imageUrl, '');
  assert.deepEqual(
    (await worker.fetch(apiRequest('/api/instagram/status'), env).then((result) => result.json()))
      .imageUrls,
    ['https://images.example/keep.jpg'],
  );
});

test('daily image generation creates one FLUX.2 Klein 9B JPEG per post once per local day', async () => {
  const generatedBytes = Uint8Array.from([0xff, 0xd8, 0xff, 0x01, 0xd9]);
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    ...(await new InstagramAutomationStore(ctx, env).readSettings('42')),
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  const imageCalls = [];
  env.AI = {
    run: async (model, input) => {
      const form = await new Response(input.multipart.body, {
        headers: { 'Content-Type': input.multipart.contentType },
      }).formData();
      imageCalls.push({
        model,
        prompt: form.get('prompt'),
        width: form.get('width'),
        height: form.get('height'),
      });
      return { image: Buffer.from(generatedBytes).toString('base64') };
    },
  };
  const store = new InstagramAutomationStore(ctx, env);

  const response = await worker.fetch(
    apiRequest('/api/instagram/generate-images', { method: 'POST', body: {} }),
    env,
  );
  assert.equal(response.status, 200);
  const settings = await response.json();
  assert.equal(imageCalls.length, 10);
  assert.ok(
    imageCalls.every(
      ({ model, width, height }) =>
        model === '@cf/black-forest-labs/flux-2-klein-9b' && width === '1024' && height === '1024',
    ),
  );
  assert.equal(settings.generatedImages.length, 10);
  assert.equal(new Set(settings.generatedImages.map(({ url }) => url)).size, 10);
  assert.equal(settings.schedulePosts.length, 10);
  assert.ok(settings.schedulePosts.every(({ imageUrl }) => imageUrl));
  assert.equal(settings.generationStatus, 'generated');

  const generatedResponse = await worker.fetch(new Request(settings.generatedImages[0].url), env);
  assert.equal(generatedResponse.status, 200);
  assert.equal(generatedResponse.headers.get('Content-Type'), 'image/jpeg');
  assert.deepEqual(new Uint8Array(await generatedResponse.arrayBuffer()), generatedBytes);

  const sameDay = await store.generateDailyImages('42', await store.readSettings('42'), new Date());
  assert.equal(sameDay.lastGenerationDate, settings.lastGenerationDate);
  assert.equal(imageCalls.length, 10);
});

test('daily image generation only generates daily or date-due post slots', async () => {
  const generatedBytes = Uint8Array.from([0xff, 0xd8, 0xff, 0x01, 0xd9]);
  const { env, ctx } = createEnvironment();
  const store = new InstagramAutomationStore(ctx, env);
  const settings = await store.readSettings('42');
  settings.connected = true;
  settings.timeZone = 'UTC';
  settings.schedulePosts = [
    {
      id: 'daily-post',
      date: null,
      time: '09:07',
      imageUrl: '',
      caption: '',
      imagePrompt: 'A daily illustration.',
    },
    {
      id: 'due-post',
      date: '2026-01-02',
      time: '10:07',
      imageUrl: '',
      caption: '',
      imagePrompt: 'An illustration due today.',
    },
    {
      id: 'future-post',
      date: '2026-01-03',
      time: '11:07',
      imageUrl: '',
      caption: '',
      imagePrompt: 'An illustration for tomorrow.',
    },
  ];
  const imagePrompts = [];
  env.AI = {
    run: async (_model, input) => {
      const form = await new Response(input.multipart.body, {
        headers: { 'Content-Type': input.multipart.contentType },
      }).formData();
      imagePrompts.push(form.get('prompt'));
      return { image: Buffer.from(generatedBytes).toString('base64') };
    },
  };

  const generated = await store.generateDailyImages(
    '42',
    settings,
    new Date('2026-01-02T08:00:00.000Z'),
    true,
  );
  assert.equal(imagePrompts.length, 2);
  assert.deepEqual(
    generated.generatedMedia.map(({ postId }) => postId),
    ['daily-post', 'due-post'],
  );
  assert.equal(generated.schedulePosts.find(({ id }) => id === 'future-post').imageUrl, '');
});

test('image generation reports exhausted Workers AI free quota as a retryable 429', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    ...(await new InstagramAutomationStore(ctx, env).readSettings('42')),
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  env.AI = {
    run: async () => {
      throw new Error(
        "4006: you have used up your daily free allocation of 10,000 neurons, please upgrade to Cloudflare's Workers Paid plan if you would like to continue usage.",
      );
    },
  };

  const response = await worker.fetch(
    apiRequest('/api/instagram/generate-images', { method: 'POST', body: {} }),
    env,
  );
  assert.equal(response.status, 429);
  const result = await response.json();
  assert.match(result.error, /free daily quota is exhausted/i);
  assert.equal(result.settings.generationStatus, 'quota_exhausted');
  assert.equal(result.settings.generationMessage, result.error);
});

test('caption preview reports exhausted Workers AI free quota without a server error', async () => {
  const { env, ctx } = createEnvironment({
    AI: {
      run: async () => {
        throw new Error('4006: you have used up your daily free allocation of 10,000 neurons.');
      },
    },
  });
  await grantOwnerSession(ctx);

  const response = await worker.fetch(
    apiRequest('/api/instagram/preview', {
      method: 'POST',
      body: {
        prompt: 'Write a useful caption.',
        imageUrl: 'https://images.example/post.jpg',
      },
    }),
    env,
  );
  assert.equal(response.status, 429);
  assert.match((await response.json()).error, /free daily quota is exhausted/i);
});

test('JPEG uploads require an Instagram session and are served from unguessable public URLs', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  const upload = (token, contentType, bytes) =>
    worker.fetch(
      new Request('https://worker.example/api/instagram/media', {
        method: 'POST',
        headers: {
          Origin: origin,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': contentType,
        },
        body: bytes,
      }),
      env,
    );

  assert.equal((await upload(null, 'image/jpeg', Uint8Array.from([0xff, 0xd8, 0xff]))).status, 401);
  assert.equal(
    (await upload(ownerSessionToken, 'image/png', Uint8Array.from([0xff, 0xd8, 0xff]))).status,
    415,
  );
  assert.equal(
    (await upload(ownerSessionToken, 'image/jpeg', Uint8Array.from([0x00, 0x01, 0x02]))).status,
    400,
  );

  const uploaded = await upload(
    ownerSessionToken,
    'image/jpeg',
    Uint8Array.from([0xff, 0xd8, 0xff, 0x01]),
  );
  assert.equal(uploaded.status, 201);
  const { imageUrl, uploadedMediaCount } = await uploaded.json();
  assert.equal(uploadedMediaCount, 1);
  assert.match(imageUrl, /^https:\/\/worker\.example\/media\/42\/[A-Za-z0-9_-]+\.jpg$/);

  const publicImage = await worker.fetch(new Request(imageUrl), env);
  assert.equal(publicImage.status, 200);
  assert.equal(publicImage.headers.get('Content-Type'), 'image/jpeg');
  assert.deepEqual(
    new Uint8Array(await publicImage.arrayBuffer()),
    Uint8Array.from([0xff, 0xd8, 0xff, 0x01]),
  );

  const settings = await worker.fetch(
    apiRequest('/api/instagram/settings', {
      method: 'PUT',
      body: {
        imageUrls: [],
        scheduleTimes: ['09:00'],
        prompt: 'Write a useful caption.',
        enabled: false,
      },
    }),
    env,
  );
  assert.equal(settings.status, 200);
  assert.equal((await settings.json()).uploadedMediaCount, 0);
  assert.equal((await worker.fetch(new Request(imageUrl), env)).status, 404);
});

test('MP4 uploads are chunked, support byte ranges, and delete every stored chunk', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  const videoBytes = new Uint8Array(4 * 1024 * 1024 + 24);
  videoBytes.set([0, 0, 0, 24], 0);
  videoBytes.set(new TextEncoder().encode('ftypisom'), 4);
  for (let index = 12; index < videoBytes.length; index += 1) {
    videoBytes[index] = index % 251;
  }

  const uploaded = await worker.fetch(
    new Request('https://worker.example/api/instagram/media', {
      method: 'POST',
      headers: {
        Origin: origin,
        Authorization: `Bearer ${ownerSessionToken}`,
        'Content-Type': 'video/mp4',
      },
      body: videoBytes,
    }),
    env,
  );
  assert.equal(uploaded.status, 201);
  const { mediaUrl, mediaType, mimeType } = await uploaded.json();
  assert.equal(mediaType, 'REELS');
  assert.equal(mimeType, 'video/mp4');
  assert.match(mediaUrl, /^https:\/\/worker\.example\/media\/42\/[A-Za-z0-9_-]+\.mp4$/);

  const rangeStart = 4 * 1024 * 1024 - 8;
  const rangeEnd = rangeStart + 24;
  const range = await worker.fetch(
    new Request(mediaUrl, { headers: { Range: `bytes=${rangeStart}-${rangeEnd}` } }),
    env,
  );
  assert.equal(range.status, 206);
  assert.equal(
    range.headers.get('Content-Range'),
    `bytes ${rangeStart}-${rangeEnd}/${videoBytes.length}`,
  );
  assert.equal(range.headers.get('Content-Type'), 'video/mp4');
  assert.deepEqual(
    new Uint8Array(await range.arrayBuffer()),
    videoBytes.subarray(rangeStart, rangeEnd + 1),
  );

  const removed = await worker.fetch(
    apiRequest('/api/instagram/media', {
      method: 'DELETE',
      body: { mediaUrl },
    }),
    env,
  );
  assert.equal(removed.status, 200);
  assert.equal((await worker.fetch(new Request(mediaUrl), env)).status, 404);
});

test('image uploads are capped at ten per connected Instagram account', async () => {
  const { env, ctx } = createEnvironment();
  await grantOwnerSession(ctx);
  await ctx.storage.put('instagram-settings:42', {
    connected: true,
    username: 'instagram-owner',
    instagramUserId: '42',
  });
  const image = Uint8Array.from([0xff, 0xd8, 0xff, 0x01]);
  let uploadedCount = 0;
  for (let index = 0; index < 10; index += 1) {
    const response = await worker.fetch(
      new Request('https://worker.example/api/instagram/media', {
        method: 'POST',
        headers: {
          Origin: origin,
          Authorization: `Bearer ${ownerSessionToken}`,
          'Content-Type': 'image/jpeg',
        },
        body: image,
      }),
      env,
    );
    assert.equal(response.status, 201);
    uploadedCount = (await response.json()).uploadedMediaCount;
  }
  assert.equal(uploadedCount, 10);
  const overLimit = await worker.fetch(
    new Request('https://worker.example/api/instagram/media', {
      method: 'POST',
      headers: {
        Origin: origin,
        Authorization: `Bearer ${ownerSessionToken}`,
        'Content-Type': 'image/jpeg',
      },
      body: image,
    }),
    env,
  );
  assert.equal(overLimit.status, 400);
});

test('scheduler publishes a dated post only at its selected date and minute', async () => {
  const { env, ctx } = createEnvironment();
  const store = new InstagramAutomationStore(ctx, env);
  const settings = await store.readSettings('42');
  Object.assign(settings, {
    connected: true,
    instagramUserId: '42',
    enabled: true,
    dailyImageGeneration: false,
    timeZone: 'UTC',
    schedulePosts: [
      {
        id: 'dated-post',
        date: '2026-01-02',
        time: '09:07',
        imageUrl: 'https://images.example/dated-post.jpg',
        caption: 'A scheduled caption.',
        imagePrompt: 'A polished technology illustration.',
      },
    ],
  });
  await store.saveSettings('42', settings);

  await store.runScheduledForAccount(
    '42',
    await store.readSettings('42'),
    new Date('2026-01-01T09:07:00.000Z'),
  );
  assert.equal((await store.readSettings('42')).lastAttemptDate, null);

  await store.runScheduledForAccount(
    '42',
    await store.readSettings('42'),
    new Date('2026-01-02T09:06:00.000Z'),
  );
  assert.equal((await store.readSettings('42')).lastAttemptDate, null);

  await store.runScheduledForAccount(
    '42',
    await store.readSettings('42'),
    new Date('2026-01-02T09:07:00.000Z'),
  );
  const attempted = await store.readSettings('42');
  assert.equal(attempted.lastAttemptDate, '2026-01-02');
  assert.deepEqual(attempted.lastAttemptTimes, ['09:07']);
  assert.deepEqual(attempted.lastAttemptPostIds, ['dated-post']);
});

test('daily scheduler publishes each of ten assigned images and captions once at its own time', async () => {
  const { env, ctx } = createEnvironment({
    AI: { run: async () => ({ response: 'A scheduled caption.' }) },
  });
  const iv = Buffer.alloc(12, 4);
  const cipher = createCipheriv('aes-256-gcm', Buffer.alloc(32, 9), iv);
  const encryptedToken = Buffer.concat([
    cipher.update('scheduled-token'),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
  const store = new InstagramAutomationStore(ctx, env);
  const postTimes = [
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
  ];
  const schedulePosts = postTimes.map((time, index) => ({
    id: `post-${index + 1}`,
    time,
    imageUrl: `https://images.example/post-${index + 1}.jpg`,
    caption: `Caption for post ${index + 1}.`,
    imagePrompt: `Image prompt for post ${index + 1}.`,
  }));
  const settings = {
    ...(await store.readSettings('42')),
    connected: true,
    instagramUserId: '42',
    authProvider: 'unified_login',
    accessTokenEncrypted: `${iv.toString('base64')}.${encryptedToken.toString('base64')}`,
    tokenExpiresAt: Date.now() + 60_000,
    imageUrls: schedulePosts.map(({ imageUrl }) => imageUrl),
    schedulePosts,
    dailyImageGeneration: false,
    scheduleTimes: postTimes,
    timeZone: 'UTC',
    enabled: true,
  };
  await store.saveSettings('42', settings);
  const originalFetch = globalThis.fetch;
  const publishedImages = [];
  const publishedCaptions = [];
  let containerNumber = 0;
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith('/content_publishing_limit')) {
      return Response.json({ data: [{ quota_usage: 0 }] });
    }
    if (url.pathname.endsWith('/media') && init.method === 'POST') {
      const body = new URLSearchParams(String(init.body));
      publishedImages.push(body.get('image_url'));
      publishedCaptions.push(body.get('caption'));
      containerNumber += 1;
      return Response.json({ id: `scheduled-container-${containerNumber}` });
    }
    if (url.pathname.includes('/scheduled-container-')) {
      return Response.json({ status_code: 'FINISHED' });
    }
    if (url.pathname.endsWith('/media_publish')) {
      return Response.json({ id: `scheduled-media-${containerNumber}` });
    }
    throw new Error(`Unexpected mocked Instagram endpoint: ${url}`);
  };

  try {
    for (const time of postTimes) {
      const scheduledAt = new Date(`2026-01-01T${time}:00.000Z`);
      await store.runScheduledForAccount('42', await store.readSettings('42'), scheduledAt);
      await store.runScheduledForAccount('42', await store.readSettings('42'), scheduledAt);
    }
    assert.equal(publishedImages.length, 10);
    assert.deepEqual(
      publishedImages,
      schedulePosts.map(({ imageUrl }) => imageUrl),
    );
    assert.deepEqual(
      publishedCaptions,
      schedulePosts.map(({ caption }) => caption),
    );
    assert.deepEqual((await store.readSettings('42')).lastAttemptTimes, postTimes);
    assert.deepEqual(
      (await store.readSettings('42')).lastAttemptPostIds,
      schedulePosts.map(({ id }) => id),
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('scheduler publishes manual photos and Reels without requiring daily image generation', async () => {
  const { env, ctx } = createEnvironment({
    AI: {
      run: async () => {
        throw new Error('4006: used up your daily free allocation');
      },
    },
  });
  const iv = Buffer.alloc(12, 8);
  const cipher = createCipheriv('aes-256-gcm', Buffer.alloc(32, 9), iv);
  const encryptedToken = Buffer.concat([
    cipher.update('scheduled-token'),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
  const store = new InstagramAutomationStore(ctx, env);
  const settings = {
    ...(await store.readSettings('42')),
    connected: true,
    instagramUserId: '42',
    authProvider: 'unified_login',
    accessTokenEncrypted: `${iv.toString('base64')}.${encryptedToken.toString('base64')}`,
    tokenExpiresAt: Date.now() + 60_000,
    enabled: true,
    dailyImageGeneration: true,
    timeZone: 'UTC',
    schedulePosts: [
      {
        id: 'manual-photo',
        time: '09:00',
        mediaUrl: 'https://media.example/manual.jpg',
        mediaType: 'IMAGE',
        altText: 'A blue device on a desk.',
        boostAfterPublish: true,
        caption: 'A manually prepared photo.',
        imagePrompt: 'A photo.',
      },
      {
        id: 'manual-reel',
        time: '10:00',
        mediaUrl: 'https://worker.example/media/42/reel.mp4',
        mediaType: 'REELS',
        title: 'A useful reel.',
        description: 'Posted without paid AI usage.',
        caption: '',
        imagePrompt: '',
        boostAfterPublish: true,
      },
    ],
  };
  await store.saveSettings('42', settings);
  const originalFetch = globalThis.fetch;
  const publishedRequests = [];
  let mediaNumber = 0;
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith('/content_publishing_limit'))
      return Response.json({ data: [{ quota_usage: 0 }] });
    if (url.pathname.endsWith('/media') && init.method === 'POST') {
      publishedRequests.push(new URLSearchParams(String(init.body)));
      mediaNumber += 1;
      return Response.json({ id: `manual-container-${mediaNumber}` });
    }
    if (url.pathname.includes('/manual-container-'))
      return Response.json({ status_code: 'FINISHED' });
    if (url.pathname.endsWith('/media_publish'))
      return Response.json({ id: `manual-media-${mediaNumber}` });
    throw new Error(`Unexpected mocked Instagram endpoint: ${url}`);
  };

  try {
    await store.runScheduledForAccount(
      '42',
      await store.readSettings('42'),
      new Date('2026-01-01T09:00:00.000Z'),
    );
    await store.runScheduledForAccount(
      '42',
      await store.readSettings('42'),
      new Date('2026-01-01T10:00:00.000Z'),
    );
    const published = await store.readSettings('42');
    assert.equal(publishedRequests.length, 2);
    assert.equal(publishedRequests[0].get('image_url'), 'https://media.example/manual.jpg');
    assert.equal(publishedRequests[0].get('caption'), 'A manually prepared photo.');
    assert.equal(publishedRequests[0].get('alt_text'), 'A blue device on a desk.');
    assert.equal(publishedRequests[0].has('video_url'), false);
    assert.equal(publishedRequests[1].get('media_type'), 'REELS');
    assert.equal(publishedRequests[1].get('video_url'), 'https://worker.example/media/42/reel.mp4');
    assert.equal(
      publishedRequests[1].get('caption'),
      'A useful reel.\n\nPosted without paid AI usage.',
    );
    assert.equal(publishedRequests[1].get('share_to_feed'), 'true');
    assert.equal(publishedRequests[1].has('image_url'), false);
    assert.equal(publishedRequests[1].has('alt_text'), false);
    assert.equal(published.generationStatus, 'not_generated');
    assert.equal(published.lastStatus, 'published');
    assert.equal(published.boostReminder.postId, 'manual-reel');
    assert.deepEqual(
      published.boostReminders.map(({ postId }) => postId),
      ['manual-photo', 'manual-reel'],
    );
    assert.equal(published.boostReminder.url, 'https://business.facebook.com/latest/');
    assert.match(published.lastMessage, /no ad or spend was created/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('manual publishing uses the Unified Login token and does not expose it in status', async () => {
  const { env, ctx } = createEnvironment();
  await oauthState(ctx);
  const originalFetch = globalThis.fetch;
  const graphCalls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(String(input));
    if (url.pathname === '/v27.0/oauth/access_token')
      return Response.json({ access_token: 'business-token', expires_in: 5_184_000 });
    if (url.pathname === '/v27.0/me') return Response.json({ client_business_id: 'business-42' });
    if (url.pathname === '/v27.0/me/assigned_instagram_accounts')
      return Response.json({ data: [{ id: '42', username: 'instagram-owner' }] });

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
    assert.equal(JSON.stringify(published).includes('business-token'), false);

    const createMediaCall = graphCalls.find(
      ({ url, init }) => url.pathname.endsWith('/media') && init.method === 'POST',
    );
    assert.ok(createMediaCall);
    assert.equal(createMediaCall.url.origin, 'https://graph.facebook.com');
    assert.equal(createMediaCall.init.headers.Authorization, 'Bearer business-token');
    assert.ok((await store.readSettings('42')).tokenExpiresAt > Date.now());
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
    assert.equal(statusBody.includes('business-token'), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
