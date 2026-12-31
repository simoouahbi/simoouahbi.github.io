// SPDX-License-Identifier: MIT

const STORE_ID = 'instagram-automation-primary';
const API_PREFIX = '/api/instagram';
const SETTINGS_PREFIX = 'instagram-settings:';
const PUBLIC_SITE_PREFIX = 'instagram-public-site:';
const SESSION_PREFIX = 'instagram-session:';
const DEFAULT_TIME = '09:00';
const DEFAULT_TIME_ZONE = 'Africa/Casablanca';
const DEFAULT_SCHEDULE_TIMES = [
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
const DEFAULT_IMAGE_PROMPTS = [
  'A premium AI developer board with glowing cyan circuit traces on a deep navy studio background.',
  'A friendly original 3D ecosystem mascot with expressive eyes, soft fur, and vivid cyan and lime accents.',
  'A compact edge-AI computer rendered as a cinematic, high-end hardware product photo.',
  'A miniature smart-home hub with elegant white surfaces and subtle cyan lighting.',
  'A dramatic close-up of a modern computer chip with luminous blue and green circuitry.',
  'A polished IoT gateway with antennae, realistic materials, and soft neon rim lighting.',
  'A playful 3D robot assistant in a clean futuristic studio, with bright blue and lime details.',
  'A secure cloud server appliance with cinematic lighting and a dark navy background.',
  'A vibrant maker education kit with a small circuit board and colorful components.',
  'A futuristic technology marketplace scene featuring several original miniature AI devices.',
];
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
const MAX_IMAGE_PROMPT_CHARS = 2048;
const MAX_MEDIA_STORAGE_BYTES = 900 * 1024 * 1024;
const MEDIA_STORAGE_RESERVE_BYTES = 7 * 1024 * 1024;
const AI_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const IMAGE_MODEL = '@cf/black-forest-labs/flux-2-klein-9b';
const WORKERS_AI_QUOTA_MESSAGE =
  'Cloudflare Workers AI free daily quota is exhausted. Image and caption generation will work again after the quota resets; paid usage is required to continue today.';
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
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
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
      if (!['GET', 'POST', 'PUT', 'DELETE'].includes(request.method)) {
        return cors(
          jsonResponse(
            405,
            { error: 'Method not allowed.' },
            {
              Allow: 'GET, POST, PUT, DELETE, OPTIONS',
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
  const schedulePosts = DEFAULT_SCHEDULE_TIMES.map((time, index) => ({
    id: `post-${index + 1}`,
    time,
    date: null,
    imageUrl: '',
    caption: '',
    imagePrompt: DEFAULT_IMAGE_PROMPTS[index],
  }));
  return {
    connected: false,
    username: null,
    instagramAvatarUrl: null,
    imageUrls: [],
    time: DEFAULT_TIME,
    scheduleTimes: DEFAULT_SCHEDULE_TIMES,
    schedulePosts,
    dailyImageGeneration: true,
    lastGenerationDate: null,
    lastGenerationAttemptDate: null,
    generationStatus: 'not_generated',
    generationMessage: null,
    generatedMedia: [],
    timeZone: DEFAULT_TIME_ZONE,
    prompt: DEFAULT_PROMPT,
    enabled: false,
    lastAttemptDate: null,
    lastAttemptTimes: [],
    lastAttemptPostIds: [],
    uploadedMedia: [],
    lastStatus: 'not_configured',
    lastMessage: null,
    lastMediaId: null,
  };
}

function schedulePostsFor(settings) {
  if (Array.isArray(settings.schedulePosts)) {
    return settings.schedulePosts.map((post) => ({ ...post, date: post.date ?? null }));
  }
  const times =
    Array.isArray(settings.scheduleTimes) && settings.scheduleTimes.length
      ? settings.scheduleTimes
      : [settings.time ?? DEFAULT_TIME];
  return times.map((time, index) => ({
    id: `legacy-post-${index + 1}`,
    time,
    date: null,
    imageUrl: settings.imageUrls?.[index] ?? '',
    caption: '',
    imagePrompt: DEFAULT_IMAGE_PROMPTS[index % DEFAULT_IMAGE_PROMPTS.length],
  }));
}

function publicSettings(value) {
  const schedulePosts = schedulePostsFor(value);
  return {
    connected: Boolean(value.connected),
    username: value.username ?? null,
    imageUrls: Array.isArray(value.imageUrls) ? value.imageUrls : [],
    time: schedulePosts[0]?.time ?? value.time ?? DEFAULT_TIME,
    scheduleTimes: schedulePosts.map(({ time }) => time),
    schedulePosts,
    dailyImageGeneration: value.dailyImageGeneration !== false,
    lastGenerationDate: value.lastGenerationDate ?? null,
    generationStatus: value.generationStatus ?? 'not_generated',
    generationMessage: value.generationMessage ?? null,
    generatedImages: Array.isArray(value.generatedMedia)
      ? value.generatedMedia.map(({ postId, url }) => ({ postId, url }))
      : [],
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
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function validCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validOptionalDate(value) {
  return value === undefined || value === null || value === '' || validCalendarDate(value);
}

function isWorkersAiQuotaError(error) {
  const message = error instanceof Error ? error.message : String(error);
  return /\b4006\b|used up your daily free allocation|daily free allocation of [\d,]+ neurons/i.test(
    message,
  );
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
    const stored = await this.ctx.storage.get(this.settingsKey(accountId));
    const settings = { ...defaultSettings(), ...(stored ?? {}) };
    if (stored && !Array.isArray(stored.schedulePosts)) {
      settings.schedulePosts = schedulePostsFor({
        ...settings,
        scheduleTimes: stored.scheduleTimes ?? settings.scheduleTimes,
      });
    }
    return settings;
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
    if (pathname === `${API_PREFIX}/media` && request.method === 'DELETE')
      return this.removeMedia(request, session.accountId);
    if (pathname === `${API_PREFIX}/generate-images` && request.method === 'POST')
      return this.generateImages(session.accountId, new Date(), true);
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
    const rawPosts = Array.isArray(body.schedulePosts)
      ? body.schedulePosts
      : (Array.isArray(body.scheduleTimes) ? body.scheduleTimes : [body.time ?? current.time]).map(
          (time, index) => ({
            id: `legacy-post-${index + 1}`,
            time,
            imageUrl: current.imageUrls[index] ?? '',
            caption: '',
            imagePrompt: DEFAULT_IMAGE_PROMPTS[index % DEFAULT_IMAGE_PROMPTS.length],
          }),
        );
    if (
      rawPosts.length < 1 ||
      rawPosts.length > MAX_SCHEDULE_TIMES ||
      !rawPosts.every(
        (post) =>
          typeof post === 'object' &&
          post !== null &&
          typeof post.id === 'string' &&
          /^[A-Za-z0-9_-]{1,64}$/.test(post.id) &&
          validTime(post.time) &&
          validOptionalDate(post.date),
      )
    ) {
      return jsonResponse(400, {
        error: `Create between 1 and ${MAX_SCHEDULE_TIMES} posts with unique IDs, valid dates, and valid times.`,
      });
    }
    const postIds = new Set(rawPosts.map(({ id }) => id));
    const scheduleSlots = new Set(
      rawPosts.map(({ date, time }) => `${date || 'daily'}:${time}`),
    );
    const dailyTimes = new Set(
      rawPosts.filter(({ date }) => !date).map(({ time }) => time),
    );
    const duplicateDailySlot = rawPosts.some(
      ({ date, time }) => Boolean(date) && dailyTimes.has(time),
    );
    if (
      postIds.size !== rawPosts.length ||
      scheduleSlots.size !== rawPosts.length ||
      duplicateDailySlot
    ) {
      return jsonResponse(400, {
        error:
          'Post IDs and publication slots must be unique. A daily post cannot share a time with another post.',
      });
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
    const generatedUrls = new Set(
      (current.generatedMedia ?? []).map(({ url }) => url),
    );
    const schedulePosts = [];
    try {
      for (const [index, post] of rawPosts.entries()) {
        if (
          typeof post.imagePrompt !== 'string' ||
          post.imagePrompt.trim().length > MAX_IMAGE_PROMPT_CHARS
        ) {
          throw new TypeError(
            `Image instructions for post ${index + 1} must be no longer than ${MAX_IMAGE_PROMPT_CHARS} characters.`,
          );
        }
        if (typeof post.caption !== 'string' || post.caption.length > MAX_CAPTION_CHARS) {
          throw new TypeError(
            `Caption for post ${index + 1} must be no longer than ${MAX_CAPTION_CHARS} characters.`,
          );
        }
        let imageUrl = '';
        if (typeof post.imageUrl !== 'string') {
          throw new TypeError(`Choose an image for post ${index + 1}.`);
        }
        if (post.imageUrl.trim()) {
          imageUrl = normalizeImageUrls([post.imageUrl])[0];
          if (!imageUrls.includes(imageUrl) && !generatedUrls.has(imageUrl)) {
            throw new TypeError(`Choose a library or generated image for post ${index + 1}.`);
          }
        }
        schedulePosts.push({
          id: post.id,
          time: post.time,
          date: post.date || null,
          imageUrl,
          caption: post.caption.trim(),
          imagePrompt:
            post.imagePrompt.trim() ||
            DEFAULT_IMAGE_PROMPTS[index % DEFAULT_IMAGE_PROMPTS.length],
        });
      }
    } catch (error) {
      return jsonResponse(400, { error: error.message });
    }
    const now = localDateAndTime(new Date(), timeZone);
    const currentPosts = new Map(schedulePostsFor(current).map((post) => [post.id, post]));
    for (const post of schedulePosts) {
      if (!post.date) continue;
      const existing = currentPosts.get(post.id);
      const scheduleChanged =
        !existing ||
        existing.date !== post.date ||
        existing.time !== post.time ||
        current.timeZone !== timeZone;
      if (
        scheduleChanged &&
        (post.date < now.date || (post.date === now.date && post.time <= now.time))
      ) {
        return jsonResponse(400, {
          error: `Choose a future date and time for post ${post.id}.`,
        });
      }
    }
    const enabled = body.enabled === true;
    if (enabled && !current.connected)
      return jsonResponse(400, { error: 'Connect Instagram before enabling scheduled posts.' });
    const dailyImageGeneration =
      body.dailyImageGeneration === undefined
        ? current.dailyImageGeneration !== false
        : body.dailyImageGeneration === true;
    if (enabled && !dailyImageGeneration) {
      const assignedImages = schedulePosts.map(({ imageUrl }) => imageUrl).filter(Boolean);
      if (
        assignedImages.length !== schedulePosts.length ||
        new Set(assignedImages).size !== schedulePosts.length
      ) {
        return jsonResponse(400, {
          error: 'Assign a different public image to every scheduled post or enable daily Flux image generation.',
        });
      }
    }
    if (enabled && dailyImageGeneration && schedulePosts.some(({ imagePrompt }) => !imagePrompt)) {
      return jsonResponse(400, {
        error: 'Add image-generation instructions to every scheduled post before enabling daily generation.',
      });
    }
    const currentPrompts = schedulePostsFor(current)
      .map(({ id, imagePrompt }) => `${id}:${imagePrompt}`)
      .join('\n');
    const nextPrompts = schedulePosts
      .map(({ id, imagePrompt }) => `${id}:${imagePrompt}`)
      .join('\n');
    const regenerateImages = dailyImageGeneration && currentPrompts !== nextPrompts;
    const updated = {
      ...current,
      imageUrls,
      time: schedulePosts.map(({ time }) => time).sort()[0],
      scheduleTimes: schedulePosts.map(({ time }) => time).sort(),
      schedulePosts,
      timeZone,
      prompt: body.prompt.trim(),
      enabled,
      dailyImageGeneration,
      ...(regenerateImages
        ? {
            lastGenerationDate: null,
            lastGenerationAttemptDate: null,
            generationStatus: 'pending',
            generationMessage: 'Post slots changed. New daily images will be generated.',
          }
        : {}),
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

  async removeMedia(request, accountId) {
    const body = await readJson(request);
    let imageUrl;
    try {
      imageUrl = normalizeImageUrls([body.imageUrl])[0];
    } catch (error) {
      return jsonResponse(400, { error: error.message });
    }
    const settings = await this.readSettings(accountId);
    const uploaded = (settings.uploadedMedia ?? []).find(({ url }) => url === imageUrl);
    const generated = (settings.generatedMedia ?? []).find(({ url }) => url === imageUrl);
    const updated = {
      ...settings,
      imageUrls: settings.imageUrls.filter((url) => url !== imageUrl),
      schedulePosts: schedulePostsFor(settings).map((post) =>
        post.imageUrl === imageUrl ? { ...post, imageUrl: '' } : post,
      ),
      uploadedMedia: (settings.uploadedMedia ?? []).filter(({ url }) => url !== imageUrl),
      generatedMedia: (settings.generatedMedia ?? []).filter(({ url }) => url !== imageUrl),
    };
    updated.scheduleTimes = updated.schedulePosts.map(({ time }) => time).sort();
    updated.time = updated.scheduleTimes[0] ?? DEFAULT_TIME;
    await this.saveSettings(accountId, updated);
    if (uploaded) await this.ctx.storage.delete(uploaded.key);
    if (generated) await this.ctx.storage.delete(generated.key);
    return jsonResponse(200, publicSettings(updated));
  }

  async generateImages(accountId, nowDate = new Date(), force = false) {
    const settings = await this.readSettings(accountId);
    if (!settings.connected) {
      return jsonResponse(400, { error: 'Connect Instagram before generating daily images.' });
    }
    const generated = await this.generateDailyImages(accountId, settings, nowDate, force);
    if (!generated) {
      const refreshed = await this.readSettings(accountId);
      const quotaExceeded =
        refreshed.generationStatus === 'quota_exhausted' ||
        isWorkersAiQuotaError(refreshed.generationMessage);
      return jsonResponse(quotaExceeded ? 429 : 502, {
        error: quotaExceeded
          ? WORKERS_AI_QUOTA_MESSAGE
          : refreshed.generationMessage ?? 'Daily image generation failed.',
        settings: publicSettings(refreshed),
      });
    }
    return jsonResponse(200, publicSettings(generated));
  }

  async generateDailyImages(accountId, settings, nowDate, force = false) {
    if (!settings.dailyImageGeneration) return settings;
    const date = localDateAndTime(nowDate, settings.timeZone).date;
    if (settings.lastGenerationDate === date) return settings;
    if (!force && settings.lastGenerationAttemptDate === date) return null;
    if (!this.env.AI) {
      settings.generationStatus = 'failed';
      settings.generationMessage = 'Workers AI is not configured for image generation.';
      await this.saveSettings(accountId, settings);
      return null;
    }
    const allSchedulePosts = schedulePostsFor(settings);
    if (!allSchedulePosts.length || allSchedulePosts.length > MAX_SCHEDULE_TIMES) {
      settings.generationStatus = 'failed';
      settings.generationMessage = `Configure between 1 and ${MAX_SCHEDULE_TIMES} post slots to generate images.`;
      await this.saveSettings(accountId, settings);
      return null;
    }
    const schedulePosts = allSchedulePosts.filter((post) => !post.date || post.date === date);
    if (!schedulePosts.length) {
      const updated = {
        ...settings,
        lastGenerationDate: date,
        lastGenerationAttemptDate: date,
        generationStatus: 'not_due',
        generationMessage: 'No post dates are due today. Images will be generated on their selected dates.',
      };
      await this.saveSettings(accountId, updated);
      return updated;
    }

    settings.lastGenerationAttemptDate = date;
    settings.generationStatus = 'generating';
    settings.generationMessage = `Generating ${schedulePosts.length} FLUX.2 Klein 9B images.`;
    await this.saveSettings(accountId, settings);
    const newMedia = [];
    try {
      for (const post of schedulePosts) {
        const form = new FormData();
        form.set(
          'prompt',
          [
            post.imagePrompt,
            'Create an original, polished 3D technology illustration inspired by ECO hardware and friendly 3D mascot artwork.',
            'Use cinematic soft key light, subtle cyan and lime rim lighting, rich realistic materials, and a clean dark navy or studio background.',
            'Square composition. Do not include text, letters, watermarks, or copied logos.',
          ].join(' '),
        );
        form.set('width', '1024');
        form.set('height', '1024');
        const formResponse = new Response(form);
        const result = await this.env.AI.run(IMAGE_MODEL, {
          multipart: {
            body: formResponse.body,
            contentType: formResponse.headers.get('content-type'),
          },
        });
        if (typeof result?.image !== 'string' || !result.image) {
          throw new Error(`FLUX did not return an image for post ${post.id}.`);
        }
        const imageBytes = decodeBase64(result.image);
        if (
          imageBytes.byteLength > MAX_IMAGE_BYTES ||
          imageBytes[0] !== 0xff ||
          imageBytes[1] !== 0xd8 ||
          imageBytes[2] !== 0xff
        ) {
          throw new Error(
            `FLUX returned an image that is not a JPEG within the 7 MB limit for post ${post.id}.`,
          );
        }
        const databaseSize = this.ctx.storage.sql?.databaseSize;
        if (
          typeof databaseSize === 'number' &&
          databaseSize + imageBytes.byteLength + MEDIA_STORAGE_RESERVE_BYTES >
            MAX_MEDIA_STORAGE_BYTES
        ) {
          throw new Error('Instagram image storage is nearly full. Remove unused images and try again.');
        }
        const mediaId = randomToken(18);
        const key = `instagram-generated:${accountId}:${mediaId}`;
        let workerUrl;
        try {
          workerUrl = new URL(this.env.PUBLIC_WORKER_ORIGIN);
          if (workerUrl.protocol !== 'https:') throw new TypeError('HTTPS is required.');
        } catch {
          throw new Error('Set PUBLIC_WORKER_ORIGIN to the HTTPS Instagram Worker URL.');
        }
        const publicUrl = new URL(
          `/media/${encodeURIComponent(accountId)}/${mediaId}.jpg`,
          workerUrl.origin,
        ).toString();
        await this.ctx.storage.put(key, imageBytes);
        newMedia.push({ postId: post.id, key, url: publicUrl, date });
      }

      const mediaByPostId = new Map(newMedia.map((media) => [media.postId, media]));
      const replacedImages = new Set((settings.generatedMedia ?? []).map(({ url }) => url));
      const updated = {
        ...settings,
        schedulePosts: allSchedulePosts.map((post) => {
          const generatedImage = mediaByPostId.get(post.id);
          return {
            ...post,
            imageUrl: generatedImage?.url ?? (replacedImages.has(post.imageUrl) ? '' : post.imageUrl),
          };
        }),
        generatedMedia: newMedia,
        lastGenerationDate: date,
        generationStatus: 'generated',
        generationMessage: `${newMedia.length} FLUX.2 Klein 9B images are ready for today's posts.`,
      };
      await this.saveSettings(accountId, updated);
      for (const { key } of settings.generatedMedia ?? []) {
        await this.ctx.storage.delete(key);
      }
      return updated;
    } catch (error) {
      for (const { key } of newMedia) await this.ctx.storage.delete(key);
      const quotaExceeded = isWorkersAiQuotaError(error);
      settings.generationStatus = quotaExceeded ? 'quota_exhausted' : 'failed';
      settings.generationMessage = quotaExceeded
        ? WORKERS_AI_QUOTA_MESSAGE
        : error instanceof Error
          ? error.message
          : 'Daily image generation failed.';
      await this.saveSettings(accountId, settings);
      console.error('Daily Instagram image generation failed.', error);
      return null;
    }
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
    const imageBytes =
      (await this.ctx.storage.get(`instagram-media:${accountId}:${mediaId}`)) ??
      (await this.ctx.storage.get(`instagram-generated:${accountId}:${mediaId}`));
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
      if (isWorkersAiQuotaError(error))
        return jsonResponse(429, { error: WORKERS_AI_QUOTA_MESSAGE });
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
    for (const { key } of [
      ...(currentSettings.uploadedMedia ?? []),
      ...(currentSettings.generatedMedia ?? []),
    ]) {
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
    for (const [key] of tenants) {
      const accountId = key.slice(SETTINGS_PREFIX.length);
      await this.runScheduledForAccount(accountId, await this.readSettings(accountId));
    }
  }

  async runScheduledForAccount(accountId, settings, nowDate = new Date()) {
    if (!settings.connected || !settings.instagramUserId) return;
    const now = localDateAndTime(nowDate, settings.timeZone);
    if (settings.dailyImageGeneration && settings.lastGenerationDate !== now.date) {
      const generated = await this.generateDailyImages(accountId, settings, nowDate);
      if (!generated || generated.lastGenerationDate !== now.date) {
        if (settings.enabled) {
          settings.lastStatus = 'failed';
          settings.lastMessage =
            settings.generationMessage ?? 'Daily image generation failed; no post was published.';
          await this.saveSettings(accountId, settings);
        }
        return;
      }
      settings = generated;
    }
    if (!settings.enabled) return;
    const schedulePosts = schedulePostsFor(settings);
    const post = schedulePosts.find(
      ({ time, date }) => time === now.time && (!date || date === now.date),
    );
    if (!post) return;
    let lastAttemptPostIds = [];
    if (settings.lastAttemptDate === now.date) {
      lastAttemptPostIds = Array.isArray(settings.lastAttemptPostIds)
        ? settings.lastAttemptPostIds
        : [];
    }
    if (lastAttemptPostIds.includes(post.id)) return;
    if (!post.imageUrl) return;

    const imageUrl = post.imageUrl;
    const previousAttemptDate = settings.lastAttemptDate;
    settings.lastAttemptDate = now.date;
    settings.lastAttemptTimes = [
      ...(previousAttemptDate === now.date ? (settings.lastAttemptTimes ?? []) : []),
      now.time,
    ];
    settings.lastAttemptPostIds = [...lastAttemptPostIds, post.id];
    settings.lastStatus = 'publishing';
    settings.lastMessage = `Scheduled post ${post.id} is being sent to Instagram.`;
    await this.saveSettings(accountId, settings);
    try {
      const caption = post.caption || (await generateCaption(
        this.env,
        settings.prompt,
        imageUrl,
      ));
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
