// SPDX-License-Identifier: MIT

const STORE_ID = 'instagram-automation-primary';
const API_PREFIX = '/api/instagram';
const SETTINGS_PREFIX = 'instagram-settings:';
const PUBLIC_SITE_PREFIX = 'instagram-public-site:';
const SESSION_PREFIX = 'instagram-session:';
const DEFAULT_TIME = '09:00';
const DEFAULT_TIME_ZONE = 'Africa/Casablanca';
const DEFAULT_PROMPT = [
  'Write one original Instagram caption about the subject suggested by the image URL.',
  'Keep it clear, useful, and natural. Do not claim to have seen image details that are not',
  'available in the URL. Avoid unsupported claims and excessive hashtags. Return only the caption.',
].join(' ');
const MAX_BODY_BYTES = 16 * 1024;
const MAX_IMAGE_BYTES = 7 * 1024 * 1024;
const MAX_PROMPT_CHARS = 3000;
const MAX_CAPTION_CHARS = 2200;
const MAX_MEDIA_URLS = 30;
const MAX_UPLOADED_MEDIA = 10;
const MAX_SCHEDULE_TIMES = 10;
const MAX_MEDIA_STORAGE_BYTES = 900 * 1024 * 1024;
const MEDIA_STORAGE_RESERVE_BYTES = 7 * 1024 * 1024;
const AI_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const encoder = new TextEncoder();

function jsonResponse(status, value, headers = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

function configuredOrigins(env) {
  return new Set(
    (env.ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((origin) => origin.trim().toLowerCase())
      .filter(Boolean),
  );
}

function cors(response, origin) {
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Accept, Authorization, Content-Type');
  headers.append('Vary', 'Origin');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function storeStub(env) {
  if (!env.INSTAGRAM_STORE) throw new Error('INSTAGRAM_STORE is not configured.');
  return env.INSTAGRAM_STORE.get(env.INSTAGRAM_STORE.idFromName(STORE_ID));
}

async function readJson(request) {
  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > MAX_BODY_BYTES) throw new RangeError('Request body is too large.');
  const text = await request.text();
  if (encoder.encode(text).byteLength > MAX_BODY_BYTES)
    throw new RangeError('Request body is too large.');
  return JSON.parse(text);
}

async function readLimitedBytes(request, maxBytes, errorMessage) {
  const reader = request.body?.getReader();
  if (!reader) throw new TypeError('Choose a JPEG image file.');
  const chunks = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new RangeError(errorMessage);
    }
    chunks.push(value);
  }
  const result = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

function forwardToStore(request, env, pathname) {
  const url = new URL(request.url);
  const target = new URL(`${pathname}${url.search}`, 'https://instagram-automation-store');
  target.searchParams.set('_worker_origin', url.origin);
  return storeStub(env).fetch(new Request(target, request));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '/healthz') {
      return jsonResponse(200, {
        service: 'ECO Instagram automation',
        status: 'ok',
        callback: '/oauth/callback',
      });
    }

    if (url.pathname.startsWith(API_PREFIX)) {
      const origin = request.headers.get('Origin');
      const origins = configuredOrigins(env);
      if (!origin || !origins.has(origin.toLowerCase())) {
        return jsonResponse(403, { error: 'A configured website origin is required.' });
      }
      if (request.method === 'OPTIONS') {
        return cors(new Response(null, { status: 204 }), origin);
      }
      if (!['GET', 'POST', 'PUT'].includes(request.method)) {
        return cors(
          jsonResponse(
            405,
            { error: 'Method not allowed.' },
            {
              Allow: 'GET, POST, PUT, OPTIONS',
            },
          ),
          origin,
        );
      }
      try {
        return cors(await forwardToStore(request, env, url.pathname), origin);
      } catch (error) {
        console.error('Instagram automation request failed.', error);
        return cors(
          jsonResponse(503, { error: 'The Instagram automation service is unavailable.' }),
          origin,
        );
      }
    }

    if (url.pathname === '/oauth/callback') {
      try {
        return await forwardToStore(request, env, url.pathname);
      } catch (error) {
        console.error('Instagram OAuth callback failed.', error);
        return new Response('Instagram connection failed. Check the Worker logs and try again.', {
          status: 503,
        });
      }
    }

    if (url.pathname.startsWith('/media/')) {
      if (!['GET', 'HEAD'].includes(request.method)) {
        return new Response('Method not allowed.', {
          status: 405,
          headers: { Allow: 'GET, HEAD' },
        });
      }
      try {
        return await forwardToStore(request, env, url.pathname);
      } catch (error) {
        console.error('Instagram public image request failed.', error);
        return new Response('Image unavailable.', { status: 503 });
      }
    }

    return new Response('Not found.', { status: 404 });
  },

  scheduled(_controller, env, ctx) {
    ctx.waitUntil(
      (async () => {
        try {
          await storeStub(env).fetch(
            new Request('https://instagram-automation-store/internal/scheduled', {
              method: 'POST',
            }),
          );
        } catch (error) {
          console.error('Scheduled Instagram publishing failed.', error);
        }
      })(),
    );
  },
};

function encodeBase64(value) {
  let binary = '';
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decodeBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function randomToken(byteLength = 32) {
  return encodeBase64(crypto.getRandomValues(new Uint8Array(byteLength)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

function encodeHex(value) {
  return Array.from(value, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function encryptionKey(env) {
  if (!env.INSTAGRAM_ENCRYPTION_KEY) throw new Error('INSTAGRAM_ENCRYPTION_KEY is not configured.');
  const raw = decodeBase64(env.INSTAGRAM_ENCRYPTION_KEY);
  if (raw.byteLength !== 32)
    throw new Error('INSTAGRAM_ENCRYPTION_KEY must decode to exactly 32 bytes.');
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptToken(value, env) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await encryptionKey(env),
    encoder.encode(value),
  );
  return `${encodeBase64(iv)}.${encodeBase64(new Uint8Array(encrypted))}`;
}

async function decryptToken(value, env) {
  if (typeof value !== 'string') throw new Error('No Instagram access token is stored.');
  const [encodedIv, encodedCiphertext] = value.split('.');
  if (!encodedIv || !encodedCiphertext) throw new Error('The saved Instagram token is invalid.');
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: decodeBase64(encodedIv) },
    await encryptionKey(env),
    decodeBase64(encodedCiphertext),
  );
  return new TextDecoder().decode(plaintext);
}

function defaultSettings() {
  return {
    connected: false,
    username: null,
    instagramAvatarUrl: null,
    imageUrls: [],
    time: DEFAULT_TIME,
    scheduleTimes: [DEFAULT_TIME],
    timeZone: DEFAULT_TIME_ZONE,
    prompt: DEFAULT_PROMPT,
    enabled: false,
    lastAttemptDate: null,
    lastAttemptTimes: [],
    uploadedMedia: [],
    lastStatus: 'not_configured',
    lastMessage: null,
    lastMediaId: null,
  };
}

function publicSettings(value) {
  return {
    connected: Boolean(value.connected),
    username: value.username ?? null,
    imageUrls: Array.isArray(value.imageUrls) ? value.imageUrls : [],
    time: value.time ?? DEFAULT_TIME,
    scheduleTimes:
      Array.isArray(value.scheduleTimes) && value.scheduleTimes.length
        ? value.scheduleTimes
        : [value.time ?? DEFAULT_TIME],
    uploadedMediaCount: Array.isArray(value.uploadedMedia) ? value.uploadedMedia.length : 0,
    timeZone: value.timeZone ?? DEFAULT_TIME_ZONE,
    prompt: value.prompt ?? DEFAULT_PROMPT,
    enabled: Boolean(value.enabled),
    lastAttemptDate: value.lastAttemptDate ?? null,
    lastStatus: value.lastStatus ?? 'not_configured',
    lastMessage: value.lastMessage ?? null,
    lastMediaId: value.lastMediaId ?? null,
  };
}

function instagramPublicSiteKey(origin) {
  return `${PUBLIC_SITE_PREFIX}${encodeURIComponent(origin)}`;
}

function safeAvatarUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function validTime(value) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):(00|15|30|45)$/.test(value);
}

function normalizeImageUrls(value) {
  if (!Array.isArray(value) || value.length > MAX_MEDIA_URLS) {
    throw new TypeError(`Use no more than ${MAX_MEDIA_URLS} public image URLs.`);
  }
  const urls = value.map((entry) => {
    if (typeof entry !== 'string') throw new TypeError('Every media URL must be text.');
    const url = new URL(entry.trim());
    if (url.protocol !== 'https:' || url.username || url.password) {
      throw new TypeError('Media URLs must use HTTPS and cannot contain credentials.');
    }
    return url.toString();
  });
  if (new Set(urls).size !== urls.length) throw new TypeError('Remove duplicate image URLs.');
  return urls;
}

function validateCaption(value) {
  if (typeof value !== 'string') throw new TypeError('Caption must be text.');
  const caption = value.trim();
  if (!caption || caption.length > MAX_CAPTION_CHARS) {
    throw new TypeError(`Caption must contain 1 to ${MAX_CAPTION_CHARS} characters.`);
  }
  return caption;
}

function callbackUrl(workerOrigin) {
  if (!workerOrigin) throw new Error('The public Worker origin is missing.');
  const base = new URL(workerOrigin);
  if (base.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(base.hostname)) {
    throw new Error('The Worker origin must use HTTPS outside local development.');
  }
  return new URL('/oauth/callback', base).toString();
}

function frontendReturnPath(value) {
  if (value === null) return '/instagram-automation.html';
  return [
    '/instagram-automation.html',
    '/0661619230.github.io/instagram-automation.html',
  ].includes(value) ? value : null;
}

function frontendReturnUrl(env, status, sessionToken, returnOrigin, returnPath) {
  const defaultOrigin = new URL(env.FRONTEND_URL ?? 'https://simoouahbi.github.io').origin;
  const frontendOrigin =
    typeof returnOrigin === 'string' && configuredOrigins(env).has(returnOrigin.toLowerCase())
      ? returnOrigin
      : defaultOrigin;
  const frontend = new URL(frontendOrigin);
  const result = new URL(frontendReturnPath(returnPath) ?? '/instagram-automation.html', frontend);
  result.searchParams.set('instagram', status);
  if (sessionToken)
    result.hash = new URLSearchParams({ 'instagram-session': sessionToken }).toString();
  return result.toString();
}

function graphApiBase(env) {
  const version = (env.INSTAGRAM_GRAPH_API_VERSION ?? 'v27.0').trim();
  if (!/^v\d+\.\d+$/.test(version))
    throw new Error('INSTAGRAM_GRAPH_API_VERSION must look like v27.0.');
  return `https://graph.facebook.com/${version}`;
}

async function graphRequest(env, token, path, init = {}) {
  const url = new URL(`${graphApiBase(env)}/${path.replace(/^\/+/, '')}`);
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init.body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
      ...init.headers,
    },
  });
  const payload = await response.json();
  if (!response.ok || payload?.error) {
    const message = payload?.error?.message ?? payload?.error_message;
    throw new Error(
      typeof message === 'string' ? message : `Instagram API returned HTTP ${response.status}.`,
    );
  }
  return payload;
}

function oauthErrorDiagnostics(payload) {
  const error = payload?.error ?? payload;
  const diagnostics = {};
  const type = error?.type ?? error?.error_type;
  if (typeof type === 'string') diagnostics.type = type.slice(0, 80);
  if (Number.isInteger(error?.code)) diagnostics.code = error.code;
  if (Number.isInteger(error?.error_subcode)) diagnostics.subcode = error.error_subcode;
  const traceId = error?.fbtrace_id ?? error?.trace_id;
  if (typeof traceId === 'string') diagnostics.traceId = traceId.slice(0, 80);
  return diagnostics;
}

async function accessTokenFor(settings, env) {
  if (settings.authProvider !== 'unified_login') {
    throw new Error('Reconnect using Instagram or Facebook through Unified Login before publishing.');
  }
  if (!settings.accessTokenEncrypted) throw new Error('Reconnect the Instagram account.');
  const token = await decryptToken(settings.accessTokenEncrypted, env);
  if (settings.tokenExpiresAt !== null && settings.tokenExpiresAt !== undefined) {
    const expiresAt = Number(settings.tokenExpiresAt);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      throw new Error('The Meta access token expired. Reconnect the Instagram account.');
    }
  }
  return token;
}

async function generateCaption(env, prompt, imageUrl) {
  if (!env.AI) throw new Error('Workers AI is not configured for this Instagram Worker.');
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > MAX_PROMPT_CHARS) {
    throw new TypeError(`Prompt must contain 1 to ${MAX_PROMPT_CHARS} characters.`);
  }
  const result = await env.AI.run(AI_MODEL, {
    messages: [
      {
        role: 'system',
        content:
          'Write a concise Instagram caption. You cannot inspect the image URL; do not infer unseen image details. Return plain text only.',
      },
      {
        role: 'user',
        content: `Image URL: ${imageUrl}\nInstructions: ${prompt.trim()}`,
      },
    ],
    max_tokens: 350,
  });
  const caption = typeof result === 'string' ? result.trim() : result?.response?.trim();
  if (typeof caption !== 'string' || !caption) throw new Error('The AI model returned no caption.');
  return validateCaption(caption);
}

async function publishImage(env, token, userId, imageUrl, caption) {
  const limit = await graphRequest(
    env,
    token,
    `${encodeURIComponent(userId)}/content_publishing_limit`,
  );
  const usage = Array.isArray(limit.data) ? Number(limit.data[0]?.quota_usage ?? 0) : 0;
  if (usage >= 100)
    throw new Error('Instagram daily publishing limit reached. Try again after the limit resets.');

  const container = await graphRequest(env, token, `${encodeURIComponent(userId)}/media`, {
    method: 'POST',
    body: new URLSearchParams({ image_url: imageUrl, caption }),
  });
  if (typeof container.id !== 'string')
    throw new Error('Instagram did not return a media container ID.');

  let status = 'IN_PROGRESS';
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await graphRequest(env, token, container.id + '?fields=status_code');
    status = result.status_code ?? 'IN_PROGRESS';
    if (status === 'FINISHED') break;
    if (status === 'ERROR' || status === 'EXPIRED') {
      throw new Error(
        `Instagram could not process this image (${status}). Verify it is a public JPEG image URL.`,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  if (status !== 'FINISHED')
    throw new Error('Instagram is still processing the image. Try publishing again later.');

  const published = await graphRequest(env, token, `${encodeURIComponent(userId)}/media_publish`, {
    method: 'POST',
    body: new URLSearchParams({ creation_id: container.id }),
  });
  if (typeof published.id !== 'string')
    throw new Error('Instagram did not confirm the published media ID.');
  return published.id;
}

function localDateAndTime(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
}

function dayIndex(date) {
  const [year, month, day] = date.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export class InstagramAutomationStore {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    try {
      return await this.route(request);
    } catch (error) {
      if (error instanceof SyntaxError) {
        return jsonResponse(400, { error: 'Request body must be valid JSON.' });
      }
      if (error instanceof RangeError) {
        return jsonResponse(413, { error: error.message });
      }
      if (error instanceof TypeError) {
        return jsonResponse(400, { error: error.message });
      }
      console.error('Instagram automation store request failed.', error);
      return jsonResponse(500, {
        error: error instanceof Error ? error.message : 'The request failed.',
      });
    }
  }

  settingsKey(accountId) {
    return `${SETTINGS_PREFIX}${accountId}`;
  }

  async readSettings(accountId) {
    return { ...defaultSettings(), ...((await this.ctx.storage.get(this.settingsKey(accountId))) ?? {}) };
  }

  async saveSettings(accountId, settings) {
    await this.ctx.storage.put(this.settingsKey(accountId), settings);
  }

  async requireOwnerSession(request) {
    const suppliedToken = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
    if (!suppliedToken) {
      return jsonResponse(401, {
        error: 'Connect an Instagram account to manage its automation.',
      });
    }
    const tokenHash = encodeHex(await digest(suppliedToken));
    const storedSession = await this.ctx.storage.get(`${SESSION_PREFIX}${tokenHash}`);
    if (!storedSession || storedSession.expiresAt <= Date.now()) {
      if (storedSession?.expiresAt <= Date.now()) {
        await this.ctx.storage.delete(`${SESSION_PREFIX}${tokenHash}`);
      }
      return jsonResponse(401, {
        error: 'The Instagram management session is invalid. Reconnect Instagram.',
      });
    }
    return storedSession;
  }

  async publicStatus(request) {
    const origin = request.headers.get('Origin')?.toLowerCase();
    if (!origin || !configuredOrigins(this.env).has(origin)) {
      return jsonResponse(403, { error: 'A configured website origin is required.' });
    }

    const accountId = await this.ctx.storage.get(instagramPublicSiteKey(origin));
    if (typeof accountId !== 'string') {
      return jsonResponse(200, { connected: false, username: null, avatarUrl: null });
    }
    const settings = await this.readSettings(accountId);
    if (!settings.connected || settings.publicSiteOrigin !== origin || !settings.username) {
      return jsonResponse(200, { connected: false, username: null, avatarUrl: null });
    }
    return jsonResponse(200, {
      connected: true,
      username: settings.username,
      avatarUrl: safeAvatarUrl(settings.instagramAvatarUrl),
    });
  }

  async route(request) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (pathname === '/oauth/callback' && request.method === 'GET') return this.completeOAuth(url);
    if (pathname.startsWith('/media/') && ['GET', 'HEAD'].includes(request.method))
      return this.readPublicMedia(pathname, request.method);
    if (pathname === '/internal/scheduled' && request.method === 'POST') {
      await this.runScheduled();
      return jsonResponse(200, { ok: true });
    }
    if (!pathname.startsWith(API_PREFIX)) return jsonResponse(404, { error: 'Not found.' });
    if (pathname === `${API_PREFIX}/oauth/start` && request.method === 'POST')
      return this.startOAuth(request);
    if (pathname === `${API_PREFIX}/public-status` && request.method === 'GET')
      return this.publicStatus(request);

    const session = await this.requireOwnerSession(request);
    if (session instanceof Response) return session;

    if (pathname === `${API_PREFIX}/status` && request.method === 'GET') {
      return jsonResponse(200, publicSettings(await this.readSettings(session.accountId)));
    }
    if (pathname === `${API_PREFIX}/settings` && request.method === 'PUT')
      return this.updateSettings(request, session.accountId);
    if (pathname === `${API_PREFIX}/media` && request.method === 'POST')
      return this.uploadMedia(request, session.accountId);
    if (pathname === `${API_PREFIX}/preview` && request.method === 'POST')
      return this.preview(request);
    if (pathname === `${API_PREFIX}/publish` && request.method === 'POST')
      return this.publishNow(request, session.accountId);
    if (pathname === `${API_PREFIX}/disconnect` && request.method === 'POST')
      return this.disconnect(session.accountId);
    return jsonResponse(404, { error: 'Not found.' });
  }

  async startOAuth(request) {
    if (
      !this.env.INSTAGRAM_CLIENT_ID ||
      !this.env.INSTAGRAM_CLIENT_SECRET ||
      !this.env.INSTAGRAM_CONFIG_ID
    ) {
      return jsonResponse(503, {
        error: 'Set the Meta App ID, App Secret, and Unified Login configuration ID on the Worker first.',
      });
    }
    const requestUrl = new URL(request.url);
    const returnOrigin = request.headers.get('Origin')?.toLowerCase();
    if (!returnOrigin || !configuredOrigins(this.env).has(returnOrigin)) {
      return jsonResponse(403, { error: 'A configured website origin is required.' });
    }
    const returnPath = frontendReturnPath(requestUrl.searchParams.get('return_path'));
    if (!returnPath) {
      return jsonResponse(400, { error: 'Return path must point to the Instagram Agent page.' });
    }
    let redirectUri;
    try {
      redirectUri = callbackUrl(requestUrl.searchParams.get('_worker_origin'));
    } catch (error) {
      return jsonResponse(503, { error: error.message });
    }
    const state = randomToken();
    await this.ctx.storage.put(`oauth-state:${state}`, {
      expiresAt: Date.now() + 10 * 60 * 1000,
      redirectUri,
      returnOrigin,
      returnPath,
    });
    const authorizationUrl = new URL('https://www.facebook.com/dialog/oauth');
    authorizationUrl.searchParams.set('client_id', this.env.INSTAGRAM_CLIENT_ID);
    authorizationUrl.searchParams.set('config_id', this.env.INSTAGRAM_CONFIG_ID);
    authorizationUrl.searchParams.set('display', 'popup');
    authorizationUrl.searchParams.set('prompt', 'login');
    authorizationUrl.searchParams.set('response_type', 'code');
    authorizationUrl.searchParams.set('redirect_uri', redirectUri);
    authorizationUrl.searchParams.set('state', state);
    return jsonResponse(200, { authorizationUrl: authorizationUrl.toString() });
  }

  async completeOAuth(url) {
    const state = url.searchParams.get('state');
    const storedState = state ? await this.ctx.storage.get(`oauth-state:${state}`) : undefined;
    const status = (value, sessionToken) =>
      Response.redirect(frontendReturnUrl(
        this.env,
        value,
        sessionToken,
        storedState?.returnOrigin,
        storedState?.returnPath,
      ), 302);
    if (state) await this.ctx.storage.delete(`oauth-state:${state}`);
    if (url.searchParams.has('error') || !state) return status('authorization_cancelled');
    if (!storedState || storedState.expiresAt < Date.now()) return status('invalid_state');
    const code = url.searchParams.get('code');
    if (!code || typeof storedState.redirectUri !== 'string') return status('authorization_failed');

    const tokenUrl = new URL(`${graphApiBase(this.env)}/oauth/access_token`);
    tokenUrl.searchParams.set('client_id', this.env.INSTAGRAM_CLIENT_ID);
    tokenUrl.searchParams.set('client_secret', this.env.INSTAGRAM_CLIENT_SECRET);
    tokenUrl.searchParams.set('code', code);
    tokenUrl.searchParams.set('redirect_uri', storedState.redirectUri);
    const tokenResponse = await fetch(tokenUrl);
    const tokenPayload = await tokenResponse.json();
    const accessToken = tokenPayload?.access_token;
    if (!tokenResponse.ok || typeof accessToken !== 'string') {
      console.error(
        'Meta authorization-code exchange failed.',
        tokenResponse.status,
        oauthErrorDiagnostics(tokenPayload),
      );
      return status('token_exchange_failed');
    }

    const businessUrl = new URL(`${graphApiBase(this.env)}/me`);
    businessUrl.searchParams.set('fields', 'client_business_id');
    const businessResponse = await fetch(businessUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const businessPayload = await businessResponse.json();
    const clientBusinessId = businessPayload?.client_business_id;
    if (!businessResponse.ok || !['string', 'number'].includes(typeof clientBusinessId)) {
      console.error(
        'Meta business identity lookup failed.',
        businessResponse.status,
        oauthErrorDiagnostics(businessPayload),
      );
      return status('identity_failed');
    }

    const accountsUrl = new URL(`${graphApiBase(this.env)}/me/assigned_instagram_accounts`);
    accountsUrl.searchParams.set('fields', 'id,username,profile_picture_url');
    const accountsResponse = await fetch(accountsUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const accountsPayload = await accountsResponse.json();
    const accounts = Array.isArray(accountsPayload?.data) ? accountsPayload.data : [];
    if (!accountsResponse.ok || accounts.length !== 1) {
      console.error(
        'Instagram account lookup failed.',
        accountsResponse.status,
        oauthErrorDiagnostics(accountsPayload),
      );
      return status('identity_failed');
    }
    const instagramAccount = accounts[0];
    const accountId = instagramAccount?.id;
    if (
      !['string', 'number'].includes(typeof accountId) ||
      typeof instagramAccount?.username !== 'string'
    ) {
      console.error(
        'Instagram identity lookup failed.',
        accountsResponse.status,
        oauthErrorDiagnostics(accountsPayload),
      );
      return status('identity_failed');
    }

    const instagramAccountId = String(accountId);
    const settings = await this.readSettings(accountId);
    if (
      typeof settings.publicSiteOrigin === 'string' &&
      settings.publicSiteOrigin !== storedState.returnOrigin
    ) {
      const previousSiteKey = instagramPublicSiteKey(settings.publicSiteOrigin);
      if ((await this.ctx.storage.get(previousSiteKey)) === instagramAccountId) {
        await this.ctx.storage.delete(previousSiteKey);
      }
    }
    settings.connected = true;
    settings.username = instagramAccount.username;
    settings.instagramAvatarUrl = safeAvatarUrl(instagramAccount.profile_picture_url);
    settings.publicSiteOrigin = storedState.returnOrigin;
    settings.instagramUserId = instagramAccountId;
    settings.authProvider = 'unified_login';
    settings.clientBusinessId = String(clientBusinessId);
    settings.accessTokenEncrypted = await encryptToken(accessToken, this.env);
    const tokenExpiresIn = Number(tokenPayload?.expires_in);
    settings.tokenExpiresAt =
      Number.isFinite(tokenExpiresIn) && tokenExpiresIn > 0
        ? Date.now() + tokenExpiresIn * 1000
        : null;
    await this.saveSettings(instagramAccountId, settings);
    await this.ctx.storage.put(
      instagramPublicSiteKey(storedState.returnOrigin),
      instagramAccountId,
    );

    const sessionToken = randomToken();
    const tokenHash = encodeHex(await digest(sessionToken));
    await this.ctx.storage.put(`${SESSION_PREFIX}${tokenHash}`, {
      accountId,
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });
    return status('connected', sessionToken);
  }

  async updateSettings(request, accountId) {
    const body = await readJson(request);
    const current = await this.readSettings(accountId);
    const timeZone = typeof body.timeZone === 'string' ? body.timeZone : current.timeZone;
    try {
      new Intl.DateTimeFormat('en', { timeZone });
    } catch {
      return jsonResponse(400, { error: 'Choose a valid IANA timezone.' });
    }
    const rawScheduleTimes = Array.isArray(body.scheduleTimes)
      ? body.scheduleTimes
      : [body.time ?? current.time];
    if (
      rawScheduleTimes.length < 1 ||
      rawScheduleTimes.length > MAX_SCHEDULE_TIMES ||
      !rawScheduleTimes.every(validTime)
    ) {
      return jsonResponse(400, {
        error: `Choose between 1 and ${MAX_SCHEDULE_TIMES} schedule times on 15-minute boundaries.`,
      });
    }
    const scheduleTimes = [...new Set(rawScheduleTimes)].sort();
    if (scheduleTimes.length !== rawScheduleTimes.length) {
      return jsonResponse(400, { error: 'Schedule times must be unique.' });
    }
    if (
      typeof body.prompt !== 'string' ||
      !body.prompt.trim() ||
      body.prompt.length > MAX_PROMPT_CHARS
    ) {
      return jsonResponse(400, {
        error: `Prompt must contain 1 to ${MAX_PROMPT_CHARS} characters.`,
      });
    }
    let imageUrls;
    try {
      imageUrls = normalizeImageUrls(body.imageUrls);
    } catch (error) {
      return jsonResponse(400, { error: error.message });
    }
    const enabled = body.enabled === true;
    if (enabled && !current.connected)
      return jsonResponse(400, { error: 'Connect Instagram before enabling scheduled posts.' });
    if (enabled && imageUrls.length < 2) {
      return jsonResponse(400, {
        error: 'Add at least two image URLs before enabling daily scheduled posts.',
      });
    }
    const updated = {
      ...current,
      imageUrls,
      time: scheduleTimes[0],
      scheduleTimes,
      timeZone,
      prompt: body.prompt.trim(),
      enabled,
      uploadedMedia: (current.uploadedMedia ?? []).filter(({ url }) =>
        imageUrls.includes(url),
      ),
    };
    await this.saveSettings(accountId, updated);
    const retainedMedia = new Set(updated.uploadedMedia.map(({ key }) => key));
    for (const { key } of current.uploadedMedia ?? []) {
      if (!retainedMedia.has(key)) await this.ctx.storage.delete(key);
    }
    return jsonResponse(200, publicSettings(updated));
  }

  async uploadMedia(request, accountId) {
    const settings = await this.readSettings(accountId);
    if (!settings.connected) {
      return jsonResponse(400, { error: 'Connect Instagram before uploading images.' });
    }
    const libraryUrls = new Set([
      ...(settings.imageUrls ?? []),
      ...(settings.uploadedMedia ?? []).map(({ url }) => url),
    ]);
    if (libraryUrls.size >= MAX_MEDIA_URLS) {
      return jsonResponse(400, {
        error: `Keep no more than ${MAX_MEDIA_URLS} images in the library.`,
      });
    }
    if ((settings.uploadedMedia ?? []).length >= MAX_UPLOADED_MEDIA) {
      return jsonResponse(400, {
        error: `Upload no more than ${MAX_UPLOADED_MEDIA} JPEG files per Instagram account.`,
      });
    }
    if (!/^image\/jpeg(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
      return jsonResponse(415, { error: 'Choose a JPEG image file.' });
    }
    const contentLength = Number(request.headers.get('Content-Length') ?? 0);
    if (contentLength > MAX_IMAGE_BYTES) {
      return jsonResponse(413, { error: 'Each JPEG image must be 7 MB or smaller.' });
    }
    const imageBytes = await readLimitedBytes(
      request,
      MAX_IMAGE_BYTES,
      'Each JPEG image must be 7 MB or smaller.',
    );
    if (!imageBytes.byteLength) return jsonResponse(400, { error: 'Choose a JPEG image file.' });
    if (
      imageBytes[0] !== 0xff ||
      imageBytes[1] !== 0xd8 ||
      imageBytes[2] !== 0xff
    ) {
      return jsonResponse(400, { error: 'The selected file is not a valid JPEG image.' });
    }
    const databaseSize = this.ctx.storage.sql?.databaseSize;
    if (
      typeof databaseSize === 'number' &&
      databaseSize + imageBytes.byteLength + MEDIA_STORAGE_RESERVE_BYTES >
        MAX_MEDIA_STORAGE_BYTES
    ) {
      return jsonResponse(507, {
        error: 'Instagram image storage is nearly full. Remove unused uploaded images and try again.',
      });
    }

    const workerOrigin = new URL(request.url).searchParams.get('_worker_origin');
    let publicOrigin;
    try {
      const parsed = new URL(workerOrigin);
      if (parsed.protocol !== 'https:') throw new TypeError('HTTPS is required.');
      publicOrigin = parsed.origin;
    } catch {
      return jsonResponse(503, { error: 'The public Instagram Worker URL is unavailable.' });
    }
    const mediaId = randomToken(18);
    const key = `instagram-media:${accountId}:${mediaId}`;
    const publicUrl = new URL(`/media/${encodeURIComponent(accountId)}/${mediaId}.jpg`, publicOrigin)
      .toString();
    await this.ctx.storage.put(key, imageBytes);
    settings.uploadedMedia = [...(settings.uploadedMedia ?? []), { key, url: publicUrl }];
    await this.saveSettings(accountId, settings);
    return jsonResponse(201, {
      imageUrl: publicUrl,
      uploadedMediaCount: settings.uploadedMedia.length,
    });
  }

  async readPublicMedia(pathname, method) {
    const match = pathname.match(/^\/media\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)\.jpg$/);
    if (!match) return new Response('Not found.', { status: 404 });
    const [, accountId, mediaId] = match;
    const key = `instagram-media:${accountId}:${mediaId}`;
    const imageBytes = await this.ctx.storage.get(key);
    if (!(imageBytes instanceof Uint8Array)) return new Response('Not found.', { status: 404 });
    return new Response(method === 'HEAD' ? null : imageBytes, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': String(imageBytes.byteLength),
        'Content-Type': 'image/jpeg',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  async preview(request) {
    const body = await readJson(request);
    let imageUrl;
    try {
      imageUrl = normalizeImageUrls([body.imageUrl])[0];
    } catch (error) {
      return jsonResponse(400, { error: error.message });
    }
    const prompt = body.prompt;
    try {
      return jsonResponse(200, { caption: await generateCaption(this.env, prompt, imageUrl) });
    } catch (error) {
      if (error instanceof TypeError) return jsonResponse(400, { error: error.message });
      throw error;
    }
  }

  async publishNow(request, accountId) {
    const body = await readJson(request);
    let imageUrl;
    let caption;
    try {
      imageUrl = normalizeImageUrls([body.imageUrl])[0];
      caption = validateCaption(body.caption);
    } catch (error) {
      return jsonResponse(400, { error: error.message });
    }
    const settings = await this.readSettings(accountId);
    if (!settings.connected || !settings.instagramUserId) {
      return jsonResponse(400, { error: 'Connect the Instagram account before publishing.' });
    }
    const token = await accessTokenFor(settings, this.env);
    const mediaId = await publishImage(
      this.env,
      token,
      settings.instagramUserId,
      imageUrl,
      caption,
    );
    settings.lastStatus = 'published';
    settings.lastMessage = 'Image post published successfully.';
    settings.lastMediaId = mediaId;
    await this.saveSettings(accountId, settings);
    return jsonResponse(200, { mediaId, settings: publicSettings(settings) });
  }

  async disconnect(accountId) {
    const currentSettings = await this.readSettings(accountId);
    for (const { key } of currentSettings.uploadedMedia ?? []) {
      await this.ctx.storage.delete(key);
    }
    if (typeof currentSettings.publicSiteOrigin === 'string') {
      const siteKey = instagramPublicSiteKey(currentSettings.publicSiteOrigin);
      if ((await this.ctx.storage.get(siteKey)) === String(accountId)) {
        await this.ctx.storage.delete(siteKey);
      }
    }
    const settings = { ...defaultSettings() };
    await this.saveSettings(accountId, settings);
    const sessions = await this.ctx.storage.list({ prefix: SESSION_PREFIX });
    for (const [key, value] of sessions) {
      if (value.accountId === accountId) await this.ctx.storage.delete(key);
    }
    return jsonResponse(200, publicSettings(settings));
  }

  async runScheduled() {
    const tenants = await this.ctx.storage.list({ prefix: SETTINGS_PREFIX });
    for (const [key, storedSettings] of tenants) {
      const accountId = key.slice(SETTINGS_PREFIX.length);
      await this.runScheduledForAccount(accountId, {
        ...defaultSettings(),
        ...storedSettings,
      });
    }
  }

  async runScheduledForAccount(accountId, settings, nowDate = new Date()) {
    if (!settings.enabled || !settings.connected || !settings.instagramUserId) return;
    const now = localDateAndTime(nowDate, settings.timeZone);
    const scheduleTimes =
      Array.isArray(settings.scheduleTimes) && settings.scheduleTimes.length
        ? settings.scheduleTimes
        : [settings.time];
    if (!scheduleTimes.includes(now.time)) return;
    let lastAttemptTimes = [];
    if (settings.lastAttemptDate === now.date) {
      lastAttemptTimes =
        Array.isArray(settings.lastAttemptTimes) && settings.lastAttemptTimes.length > 0
          ? settings.lastAttemptTimes
          : [settings.time];
    }
    if (lastAttemptTimes.includes(now.time)) return;
    if (!settings.imageUrls.length) return;

    const scheduleIndex = scheduleTimes.indexOf(now.time);
    const imageIndex = (dayIndex(now.date) + scheduleIndex) % settings.imageUrls.length;
    const imageUrl = settings.imageUrls[imageIndex];
    settings.lastAttemptDate = now.date;
    settings.lastAttemptTimes = [...lastAttemptTimes, now.time];
    settings.lastStatus = 'publishing';
    settings.lastMessage = 'Scheduled post is being sent to Instagram.';
    await this.saveSettings(accountId, settings);
    try {
      const caption = await generateCaption(this.env, settings.prompt, imageUrl);
      const token = await accessTokenFor(settings, this.env);
      const mediaId = await publishImage(
        this.env,
        token,
        settings.instagramUserId,
        imageUrl,
        caption,
      );
      settings.lastStatus = 'published';
      settings.lastMessage = 'Scheduled image post published successfully.';
      settings.lastMediaId = mediaId;
    } catch (error) {
      settings.lastStatus = 'failed';
      settings.lastMessage =
        error instanceof Error ? error.message : 'Scheduled Instagram post failed.';
      console.error('Scheduled Instagram post failed.', error);
    }
    await this.saveSettings(accountId, settings);
  }
}
