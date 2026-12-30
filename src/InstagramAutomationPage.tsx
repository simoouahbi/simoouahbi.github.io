// SPDX-License-Identifier: MIT

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Image,
  ImagePlus,
  Instagram,
  LoaderCircle,
  LogOut,
  MessageCircle,
  Save,
  Sparkles,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import './SocialAgentPages.css';

type Settings = {
  connected: boolean;
  username: string | null;
  imageUrls: string[];
  time: string;
  scheduleTimes: string[];
  uploadedMediaCount: number;
  timeZone: string;
  prompt: string;
  enabled: boolean;
  lastAttemptDate: string | null;
  lastStatus: string;
  lastMessage: string | null;
  lastMediaId: string | null;
};

type Draft = { imageUrl: string; caption: string };

const SITE_BASE_URL = import.meta.env.BASE_URL;
const API_URL =
  import.meta.env.VITE_INSTAGRAM_WORKER_URL?.trim().replace(/\/+$/, '') ||
  'https://eco-instagram-automation.simoouahbi-483.workers.dev';
const SESSION_STORAGE = 'eco-instagram-session-v1';

function publicImageHref(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

const DEFAULT_PROMPT = [
  'Write one original Instagram caption. Keep it clear, useful, and natural.',
  'Do not claim to see image details that are not available in the URL.',
  'Avoid unsupported claims and excessive hashtags.',
].join(' ');
const EMPTY_SETTINGS: Settings = {
  connected: false,
  username: null,
  imageUrls: [],
  time: '09:00',
  scheduleTimes: ['09:00'],
  uploadedMediaCount: 0,
  timeZone: 'Africa/Casablanca',
  prompt: DEFAULT_PROMPT,
  enabled: false,
  lastAttemptDate: null,
  lastStatus: 'not_configured',
  lastMessage: null,
  lastMediaId: null,
};

async function apiRequest<T>(
  path: string,
  sessionToken: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  if (!API_URL)
    throw new Error('The Instagram Worker URL is not configured in the GitHub Pages build.');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (sessionToken) headers.Authorization = `Bearer ${sessionToken}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof payload.error === 'string'
        ? payload.error
        : `The Instagram service returned HTTP ${response.status}.`;
    throw new Error(message);
  }
  return payload as T;
}

export default function InstagramAutomationPage() {
  const [sessionToken, setSessionToken] = useState('');
  const [settings, setSettings] = useState<Settings>(EMPTY_SETTINGS);
  const [imageUrlsText, setImageUrlsText] = useState('');
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const imageFileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  async function loadSettings(token: string) {
    setBusy(true);
    setError('');
    try {
      const current = await apiRequest<Settings>('/api/instagram/status', token);
      const scheduleTimes =
        Array.isArray(current.scheduleTimes) && current.scheduleTimes.length
          ? current.scheduleTimes
          : [current.time];
      setSettings({ ...current, scheduleTimes, time: scheduleTimes[0] });
      setImageUrlsText(current.imageUrls.join('\n'));
      setSelectedImageUrl((selected) => selected || current.imageUrls[0] || '');
      setLoaded(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to load Instagram settings.',
      );
      setLoaded(true);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const callbackSession = new URLSearchParams(window.location.hash.slice(1)).get(
      'instagram-session',
    );
    const savedSession = callbackSession ?? window.sessionStorage.getItem(SESSION_STORAGE) ?? '';
    if (callbackSession) window.sessionStorage.setItem(SESSION_STORAGE, callbackSession);
    const result = params.get('instagram');
    if (result === 'connected') {
      setNotice(
        'Instagram connected. Add public image URLs and review a caption before publishing.',
      );
      window.history.replaceState(null, '', window.location.pathname);
    } else if (result) {
      setError(
        `Instagram connection did not finish (${result}). Check the Worker logs and try again.`,
      );
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (savedSession) {
      setSessionToken(savedSession);
      void loadSettings(savedSession);
    }
  }, []);

  async function connectInstagram() {
    setBusy(true);
    setError('');
    try {
      const result = await apiRequest<{ authorizationUrl: string }>(
        `/api/instagram/oauth/start?return_path=${encodeURIComponent(window.location.pathname)}`,
        '',
        { method: 'POST' },
      );
      window.location.assign(result.authorizationUrl);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to start Instagram authorization.',
      );
      setBusy(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const imageUrls = imageUrlsText
        .split(/\r?\n/)
        .map((value) => value.trim())
        .filter(Boolean);
      const saved = await apiRequest<Settings>('/api/instagram/settings', sessionToken, {
        method: 'PUT',
        body: {
          imageUrls,
          time: settings.scheduleTimes[0],
          scheduleTimes: settings.scheduleTimes,
          timeZone: settings.timeZone,
          prompt: settings.prompt,
          enabled: settings.enabled,
        },
      });
      setSettings(saved);
      setImageUrlsText(saved.imageUrls.join('\n'));
      setSelectedImageUrl((selected) =>
        saved.imageUrls.includes(selected) ? selected : (saved.imageUrls[0] ?? ''),
      );
      setNotice(
        saved.enabled
          ? `Instagram publishing is enabled for ${saved.scheduleTimes.length} time${saved.scheduleTimes.length === 1 ? '' : 's'} each day.`
          : 'Settings saved. Scheduled publishing remains paused.',
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to save Instagram settings.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function uploadImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;

    const currentUrls = imageUrlsText
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean);
    if (currentUrls.length + files.length > 30) {
      setError('The image library supports up to 30 images. Remove an image before adding more.');
      return;
    }
    const invalidFile = files.find(
      (file) =>
        file.type !== 'image/jpeg' &&
        (file.type !== '' || !/\.jpe?g$/i.test(file.name)),
    );
    if (invalidFile) {
      setError(`${invalidFile.name} is not a JPEG. Choose .jpg or .jpeg files.`);
      return;
    }
    const oversizedFile = files.find((file) => file.size > 7 * 1024 * 1024);
    if (oversizedFile) {
      setError(`${oversizedFile.name} is larger than the 7 MB upload limit.`);
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');
    setDraft(null);
    const uploadedUrls: string[] = [];
    let uploadedMediaCount = settings.uploadedMediaCount;
    try {
      for (const file of files) {
        const response = await fetch(`${API_URL}/api/instagram/media`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${sessionToken}`,
            'Content-Type': 'image/jpeg',
          },
          body: file,
        });
        const payload: unknown = await response.json();
        if (!response.ok) {
          const message =
            typeof payload === 'object' &&
            payload !== null &&
            'error' in payload &&
            typeof payload.error === 'string'
              ? payload.error
              : `The Instagram service returned HTTP ${response.status}.`;
          throw new Error(message);
        }
        if (
          typeof payload !== 'object' ||
          payload === null ||
          !('imageUrl' in payload) ||
          typeof payload.imageUrl !== 'string' ||
          !('uploadedMediaCount' in payload) ||
          typeof payload.uploadedMediaCount !== 'number'
        ) {
          throw new Error('The Instagram service did not return the uploaded image details.');
        }
        uploadedUrls.push(payload.imageUrl);
        uploadedMediaCount = payload.uploadedMediaCount;
      }

      if (uploadedUrls.length) {
        const nextUrls = [...currentUrls, ...uploadedUrls];
        setImageUrlsText(nextUrls.join('\n'));
        setSelectedImageUrl(uploadedUrls[0]);
        setSettings({ ...settings, uploadedMediaCount });
        setNotice(
          `${uploadedUrls.length} JPEG image${uploadedUrls.length === 1 ? '' : 's'} uploaded. Save studio settings to keep them in your library.`,
        );
      }
    } catch (requestError) {
      if (uploadedUrls.length) {
        setImageUrlsText([...currentUrls, ...uploadedUrls].join('\n'));
        setSelectedImageUrl(uploadedUrls[0]);
        setSettings({ ...settings, uploadedMediaCount });
        setNotice(
          `${uploadedUrls.length} JPEG image${uploadedUrls.length === 1 ? '' : 's'} uploaded before the error. Save studio settings to keep them in your library.`,
        );
      }
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to upload the selected image.',
      );
    } finally {
      setBusy(false);
    }
  }

  function addScheduleTime() {
    if (settings.scheduleTimes.length >= 10) return;
    const usedTimes = new Set(settings.scheduleTimes);
    let nextTime = '';
    for (let offset = 0; offset < 24 * 60; offset += 15) {
      const minutes = (12 * 60 + offset) % (24 * 60);
      const candidate = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
      if (!usedTimes.has(candidate)) {
        nextTime = candidate;
        break;
      }
    }
    if (!nextTime) return;
    const scheduleTimes = [...settings.scheduleTimes, nextTime].sort();
    setSettings({ ...settings, scheduleTimes, time: scheduleTimes[0] });
  }

  function updateScheduleTime(index: number, time: string) {
    const scheduleTimes = settings.scheduleTimes.map((value, itemIndex) =>
      itemIndex === index ? time : value,
    );
    setSettings({ ...settings, scheduleTimes, time: [...scheduleTimes].sort()[0] });
  }

  function removeScheduleTime(index: number) {
    if (settings.scheduleTimes.length <= 1) return;
    const scheduleTimes = settings.scheduleTimes.filter((_, itemIndex) => itemIndex !== index);
    setSettings({ ...settings, scheduleTimes, time: [...scheduleTimes].sort()[0] });
  }

  function removeImageUrl(index: number) {
    const imageUrls = imageUrlsText
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean);
    const removedUrl = imageUrls[index];
    const nextUrls = imageUrls.filter((_, itemIndex) => itemIndex !== index);
    setImageUrlsText(nextUrls.join('\n'));
    if (selectedImageUrl === removedUrl) setSelectedImageUrl(nextUrls[0] ?? '');
    setDraft(null);
  }

  async function generatePreview() {
    if (!selectedImageUrl.trim()) {
      setError('Select an image from the library before generating a caption.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    setDraft(null);
    try {
      const result = await apiRequest<{ caption: string }>('/api/instagram/preview', sessionToken, {
        method: 'POST',
        body: { prompt: settings.prompt, imageUrl: selectedImageUrl.trim() },
      });
      setDraft({ caption: result.caption, imageUrl: selectedImageUrl.trim() });
      setNotice('Caption preview ready. Nothing has been published.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to generate a caption preview.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function publishNow() {
    if (!draft) return;
    if (!window.confirm('Publish this reviewed image and caption to Instagram now?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await apiRequest<{ settings: Settings }>(
        '/api/instagram/publish',
        sessionToken,
        {
          method: 'POST',
          body: { imageUrl: draft.imageUrl, caption: draft.caption },
        },
      );
      setSettings(result.settings);
      setDraft(null);
      setNotice('Your image post was published to Instagram.');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to publish to Instagram.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function disconnectInstagram() {
    if (!window.confirm('Disconnect Instagram and stop all scheduled posts?')) return;
    setBusy(true);
    setError('');
    try {
      const result = await apiRequest<Settings>('/api/instagram/disconnect', sessionToken, {
        method: 'POST',
      });
      window.sessionStorage.removeItem(SESSION_STORAGE);
      setSessionToken('');
      setSettings(result);
      setDraft(null);
      setNotice('Instagram disconnected. Scheduled publishing is now off.');
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Unable to disconnect Instagram.',
      );
    } finally {
      setBusy(false);
    }
  }

  const canManage = Boolean(sessionToken);
  const previewImageHref = draft ? publicImageHref(draft.imageUrl) : null;
  const imageUrlEntries = imageUrlsText
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);

  return (
    <main id="main" className="page-main instagram-automation-page social-agent-page" tabIndex={-1}>
      <nav className="social-provider-switch" aria-label="Social agents">
        <a className="active" href={`${SITE_BASE_URL}instagram-automation.html`} aria-current="page"><Instagram size={16} /> Instagram Agent</a>
        <a href={`${SITE_BASE_URL}reddit-automation.html`}><MessageCircle size={16} /> Reddit Agent</a>
      </nav>
      <a className="instagram-back-link" href={SITE_BASE_URL}>
        <ArrowLeft size={16} /> Back to ECO
      </a>
      <header className="instagram-hero">
        <div className="instagram-brand-mark">
          <Instagram size={25} />
        </div>
        <span className="eyebrow">ECO · CREATOR STUDIO</span>
        <h1>
          Instagram <span>Agent</span>
        </h1>
        <p>Prepare, preview, and schedule original photo posts from one private workspace.</p>
        <div className="instagram-prerequisite">
          <strong>Account requirement</strong>
          <span>
            Meta publishing requires an Instagram Professional account (Business or Creator).
            Personal accounts must be converted first.
          </span>
        </div>
      </header>

      {!API_URL && (
        <section className="instagram-alert" role="alert">
          Set the GitHub Actions variable <code>VITE_INSTAGRAM_WORKER_URL</code> to the deployed
          Instagram Worker URL, then rebuild the Pages site.
        </section>
      )}
      {notice && (
        <p className="instagram-notice" role="status">
          <CheckCircle2 size={17} />
          {notice}
        </p>
      )}
      {error && (
        <p className="instagram-alert" role="alert">
          {error}
        </p>
      )}

      <section className="instagram-overview-grid">
        <article className="instagram-stat-card">
          <span>ACCOUNT</span>
          <strong>{settings.connected ? `@${settings.username}` : 'Not connected'}</strong>
          <small>
            {settings.connected
              ? 'Connected through Instagram OAuth'
              : 'Connect your Professional account to continue'}
          </small>
        </article>
        <article className="instagram-stat-card">
          <span>DAILY PUBLISHING</span>
          <strong>{settings.enabled ? 'Enabled' : 'Paused'}</strong>
          <small>
            {settings.enabled
              ? `${settings.scheduleTimes.join(', ')} · ${settings.timeZone}`
              : 'Preview and publish manually, or enable a schedule'}
          </small>
        </article>
        <article className="instagram-stat-card">
          <span>LAST RESULT</span>
          <strong>{settings.lastStatus.replaceAll('_', ' ')}</strong>
          <small>{settings.lastMessage ?? 'No Instagram posts attempted yet'}</small>
        </article>
      </section>

      <div className="instagram-workspace-grid">
        <section className="instagram-panel">
          <div className="instagram-panel-heading">
            <div className="instagram-heading-icon">
              <Instagram size={18} />
            </div>
            <div>
              <h2>Account connection</h2>
              <p>Authorize only the Instagram permissions needed to publish photos.</p>
            </div>
          </div>
          <p className="instagram-status-line">
            Each Instagram account has its own encrypted token, settings, and management session.
            Your session stays in this browser tab.
          </p>
          <div className="instagram-action-row">
            <button
              className="instagram-primary-button"
              type="button"
              onClick={connectInstagram}
              disabled={!API_URL || busy}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <ExternalLink size={16} />}
              {settings.connected ? 'Reconnect account' : 'Connect Instagram'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => void loadSettings(sessionToken)}
              disabled={!canManage || busy}
            >
              Refresh status
            </button>
            {settings.connected && (
              <button
                className="secondary-button"
                type="button"
                onClick={disconnectInstagram}
                disabled={busy}
              >
                <LogOut size={16} /> Disconnect
              </button>
            )}
          </div>
        </section>

        <section className="instagram-panel instagram-media-panel">
          <div className="instagram-panel-heading">
            <div className="instagram-heading-icon">
              <Image size={18} />
            </div>
            <div>
              <h2>Image library</h2>
              <p>Upload up to 10 JPEGs and add up to 30 images to your library.</p>
            </div>
          </div>
          <div className="instagram-action-row instagram-image-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => imageFileInput.current?.click()}
              disabled={
                !canManage ||
                busy ||
                imageUrlEntries.length >= 30 ||
                settings.uploadedMediaCount >= 10
              }
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <ImagePlus size={16} />}
              Select JPEG images
            </button>
            <span className="instagram-image-count">
              {imageUrlEntries.length}/30 images · {settings.uploadedMediaCount}/10 uploads
            </span>
            <input
              ref={imageFileInput}
              className="instagram-file-input"
              type="file"
              accept=".jpg,.jpeg,image/jpeg"
              multiple
              onChange={(event) => void uploadImages(event)}
              disabled={!canManage || busy}
            />
          </div>
          <label className="instagram-field">
            <span>Image URLs · one per line</span>
            <textarea
              rows={5}
              value={imageUrlsText}
              onChange={(event) => {
                setImageUrlsText(event.target.value);
                setDraft(null);
              }}
              placeholder={
                'https://your-site.example/images/post-01.jpg\nhttps://your-site.example/images/post-02.jpg'
              }
              disabled={!canManage}
            />
            <small>
              Meta must be able to fetch each image publicly when publishing. JPEG is required by
              Instagram’s publishing API.
            </small>
          </label>
          <p className="instagram-media-note">
            <Upload size={15} /> Selected JPEGs are hosted by the Instagram Worker at public,
            unguessable URLs so Meta can fetch them. Only upload images you want publicly viewable.
            Each JPEG may be up to 7 MB; removing one from the library and saving deletes its hosted copy.
          </p>
          {imageUrlEntries.length > 0 && (
            <ul className="instagram-image-list" aria-label="Images in the library">
              {imageUrlEntries.map((url, index) => (
                <li className="instagram-image-item" key={`${url}-${index}`}>
                  <button
                    className="instagram-image-select"
                    type="button"
                    onClick={() => {
                      setSelectedImageUrl(url);
                      setDraft(null);
                    }}
                    aria-pressed={selectedImageUrl === url}
                  >
                    <Image size={15} />
                    <span>{url}</span>
                  </button>
                  <button
                    className="instagram-image-remove"
                    type="button"
                    onClick={() => removeImageUrl(index)}
                    disabled={!canManage || busy}
                    aria-label={`Remove image ${index + 1}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className="instagram-field">
            <span>Preview image</span>
            <select
              value={selectedImageUrl}
              onChange={(event) => {
                setSelectedImageUrl(event.target.value);
                setDraft(null);
              }}
              disabled={!canManage || !imageUrlEntries.length}
            >
              {!imageUrlEntries.length && <option value="">Add an image first</option>}
              {imageUrlEntries.map((url, index) => (
                <option key={url} value={url}>
                  Image {index + 1} · {url}
                </option>
              ))}
            </select>
          </label>
          <p className="instagram-media-note">Daily schedules need at least two image URLs.</p>
        </section>
      </div>

      <section className="instagram-panel instagram-schedule-panel">
        <div className="instagram-panel-heading">
          <div className="instagram-heading-icon">
            <Sparkles size={18} />
          </div>
          <div>
            <h2>Caption agent &amp; schedule</h2>
            <p>AI drafts captions for review; automatic posts are off until you enable them.</p>
          </div>
        </div>
        <form className="instagram-settings-form" onSubmit={saveSettings}>
          <label className="instagram-field">
            <span>Agent instructions</span>
            <textarea
              rows={3}
              value={settings.prompt}
              onChange={(event) => setSettings({ ...settings, prompt: event.target.value })}
              maxLength={3000}
              disabled={!canManage}
            />
            <small>
              The caption model cannot inspect private image data; describe the style or topic you
              want.
            </small>
          </label>
          <div className="instagram-schedule-row">
            <div className="instagram-field">
              <span>Post times · {settings.scheduleTimes.length}/10 per day</span>
              <div className="instagram-schedule-times">
                {settings.scheduleTimes.map((time, index) => (
                  <div className="instagram-schedule-time" key={`schedule-time-${index}`}>
                    <label className="visually-hidden" htmlFor={`instagram-time-${index}`}>
                      Post {index + 1} time
                    </label>
                    <input
                      id={`instagram-time-${index}`}
                      type="time"
                      step={900}
                      value={time}
                      onChange={(event) => updateScheduleTime(index, event.target.value)}
                      disabled={!canManage}
                    />
                    <button
                      className="instagram-image-remove"
                      type="button"
                      onClick={() => removeScheduleTime(index)}
                      disabled={!canManage || settings.scheduleTimes.length <= 1}
                      aria-label={`Remove post time ${index + 1}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                className="secondary-button instagram-add-time"
                type="button"
                onClick={addScheduleTime}
                disabled={!canManage || settings.scheduleTimes.length >= 10}
              >
                <Plus size={15} /> Add post time
              </button>
              <small>Choose up to 10 times. The Worker checks every 15 minutes.</small>
            </div>
            <label className="instagram-field">
              <span>Time zone</span>
              <input
                value={settings.timeZone}
                onChange={(event) => setSettings({ ...settings, timeZone: event.target.value })}
                placeholder="Africa/Casablanca"
                disabled={!canManage}
              />
              <small>Use an IANA zone, for example Africa/Casablanca.</small>
            </label>
          </div>
          <label className="instagram-toggle instagram-auto-toggle">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(event) => setSettings({ ...settings, enabled: event.target.checked })}
              disabled={!canManage}
            />
            <span>
              <strong>Automatically publish at the scheduled times</strong>
              <small>
                Requires a connected Business/Creator account and at least two public image URLs.
                Each scheduled time can publish one post.
              </small>
            </span>
          </label>
          <div className="instagram-action-row">
            <button
              className="instagram-primary-button"
              type="submit"
              disabled={!canManage || busy}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />} Save studio
              settings
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={generatePreview}
              disabled={!canManage || busy || !imageUrlEntries.length}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />} Generate
              caption preview
            </button>
          </div>
        </form>
      </section>

      {draft && (
        <section className="instagram-panel instagram-preview" aria-live="polite">
          <div className="instagram-panel-heading">
            <div className="instagram-heading-icon">
              <Image size={18} />
            </div>
            <div>
              <h2>Review before publishing</h2>
              <p>This is only a preview. Nothing has been posted yet.</p>
            </div>
          </div>
          <div className="instagram-preview-grid">
            <div className="instagram-image-preview">
              {previewImageHref ? (
                <a href={previewImageHref} target="_blank" rel="noreferrer">
                  <Image size={20} />
                  <span>Open the selected photo preview</span>
                  <ExternalLink size={16} />
                </a>
              ) : (
                <p>The selected image URL is not a valid public HTTPS address.</p>
              )}
            </div>
            <label className="instagram-field">
              <span>Caption · edit before publishing</span>
              <textarea
                rows={8}
                maxLength={2200}
                value={draft.caption}
                onChange={(event) => setDraft({ ...draft, caption: event.target.value })}
              />
              <small>
                {draft.caption.length}/2200 characters. Publishing requires your confirmation.
              </small>
            </label>
          </div>
          <div className="instagram-action-row">
            <button
              className="instagram-primary-button"
              type="button"
              onClick={publishNow}
              disabled={busy || !canManage}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Instagram size={16} />} Publish
              reviewed post now
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => setDraft(null)}
              disabled={busy}
            >
              Discard preview
            </button>
          </div>
        </section>
      )}

      <section className="instagram-panel instagram-status-panel">
        <div className="instagram-panel-heading">
          <div className="instagram-heading-icon">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <h2>Automation status</h2>
            <p>Scheduled publishing supports up to 10 posts per day.</p>
          </div>
        </div>
        {!canManage && (
          <p>Connect an Instagram account to load its automation status.</p>
        )}
        {canManage && !loaded && (
          <p>{busy ? 'Loading status…' : 'Refresh status to check the latest Worker state.'}</p>
        )}
        {loaded && (
          <div className="instagram-status-details">
            <p>
              <strong>Account:</strong>{' '}
              {settings.connected ? `@${settings.username}` : 'Not connected'}
            </p>
            <p>
              <strong>Schedule:</strong>{' '}
              {settings.enabled
                ? `On · ${settings.scheduleTimes.join(', ')} ${settings.timeZone}`
                : 'Off'}
            </p>
            <p>
              <strong>Last result:</strong> {settings.lastMessage ?? settings.lastStatus}
            </p>
            {settings.lastMediaId && (
              <a
                href={`https://www.instagram.com/${settings.username}/`}
                target="_blank"
                rel="noreferrer"
              >
                Open Instagram profile <ExternalLink size={14} />
              </a>
            )}
          </div>
        )}
      </section>

      <p className="instagram-legal-note">
        Uses Meta’s official Instagram publishing API. A Professional account, Meta app credentials,
        required permissions, and public JPEG URLs are required. Review Meta’s platform terms and
        Instagram’s content policies before enabling automatic publishing.
      </p>
    </main>
  );
}
