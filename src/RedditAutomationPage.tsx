import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Instagram,
  LoaderCircle,
  LogOut,
  MessageCircle,
  Save,
  Sparkles,
} from 'lucide-react';
import './SocialAgentPages.css';

type Settings = {
  connected: boolean;
  username: string | null;
  subreddit: string;
  time: string;
  timeZone: string;
  prompt: string;
  enabled: boolean;
  lastAttemptDate: string | null;
  lastStatus: string;
  lastMessage: string | null;
  lastPostUrl: string | null;
};

type Draft = { title: string; selftext: string };

const SITE_BASE_URL = import.meta.env.BASE_URL;
const API_URL =
  import.meta.env.VITE_REDDIT_WORKER_URL?.trim().replace(/\/+$/, '') ||
  'https://eco-reddit-automation.simoouahbi-483.workers.dev';
const SESSION_STORAGE = 'eco-reddit-session-v1';
const EMPTY_SETTINGS: Settings = {
  connected: false,
  username: null,
  subreddit: '',
  time: '09:00',
  timeZone: 'Africa/Casablanca',
  prompt: '',
  enabled: false,
  lastAttemptDate: null,
  lastStatus: 'not_configured',
  lastMessage: null,
  lastPostUrl: null,
};

async function apiRequest<T>(
  path: string,
  sessionToken: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  if (!API_URL) throw new Error('The Reddit Worker URL is not configured in the GitHub Pages build.');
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
    const message = typeof payload === 'object' && payload !== null && 'error' in payload
      && typeof payload.error === 'string'
      ? payload.error
      : `The Reddit service returned HTTP ${response.status}.`;
    throw new Error(message);
  }
  return payload as T;
}

export default function RedditAutomationPage() {
  const [sessionToken, setSessionToken] = useState('');
  const [settings, setSettings] = useState<Settings>(EMPTY_SETTINGS);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadSettings(token: string) {
    setBusy(true);
    setError('');
    try {
      setSettings(await apiRequest<Settings>('/api/reddit/status', token));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to load Reddit settings.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get('reddit');
    const callbackSession = new URLSearchParams(window.location.hash.slice(1)).get('reddit-session');
    const savedSession = callbackSession ?? window.sessionStorage.getItem(SESSION_STORAGE) ?? '';
    if (callbackSession) window.sessionStorage.setItem(SESSION_STORAGE, callbackSession);
    if (result === 'connected') {
      setNotice('Reddit connected. Configure and review your first post below.');
      window.history.replaceState(null, '', window.location.pathname);
    } else if (result) {
      setError(`Reddit connection did not finish (${result}). Check Worker configuration and try again.`);
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (savedSession) {
      setSessionToken(savedSession);
      void loadSettings(savedSession);
    }
  }, []);

  async function connectReddit() {
    setBusy(true);
    setError('');
    try {
      const result = await apiRequest<{ authorizationUrl: string }>(
        `/api/reddit/oauth/start?return_path=${encodeURIComponent(window.location.pathname)}`,
        '',
        { method: 'POST' },
      );
      window.location.assign(result.authorizationUrl);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to start Reddit authorization.');
      setBusy(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const saved = await apiRequest<Settings>('/api/reddit/settings', sessionToken, {
        method: 'PUT',
        body: {
          subreddit: settings.subreddit.trim().replace(/^r\//i, ''),
          time: settings.time,
          prompt: settings.prompt,
          enabled: settings.enabled,
        },
      });
      setSettings(saved);
      setNotice(saved.enabled ? 'Automatic daily posting is enabled.' : 'Settings saved; automatic posting is paused.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to save Reddit settings.');
    } finally {
      setBusy(false);
    }
  }

  async function generatePreview() {
    setBusy(true);
    setError('');
    setNotice('');
    setDraft(null);
    try {
      setDraft(await apiRequest<Draft>('/api/reddit/preview', sessionToken, {
        method: 'POST',
        body: { prompt: settings.prompt },
      }));
      setNotice('Draft ready. Nothing has been published.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to generate a draft.');
    } finally {
      setBusy(false);
    }
  }

  async function publishDraft() {
    if (!draft || !window.confirm(`Publish this reviewed post to r/${settings.subreddit}?`)) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await apiRequest<{ settings: Settings; postUrl: string }>('/api/reddit/publish', sessionToken, {
        method: 'POST',
        body: draft,
      });
      setSettings(result.settings);
      setNotice('Your post was published.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to publish this post.');
    } finally {
      setBusy(false);
    }
  }

  async function disconnectReddit() {
    if (!window.confirm('Disconnect this Reddit account and stop its scheduled posts?')) return;
    setBusy(true);
    setError('');
    try {
      const result = await apiRequest<Settings>('/api/reddit/disconnect', sessionToken, { method: 'POST' });
      window.sessionStorage.removeItem(SESSION_STORAGE);
      setSessionToken('');
      setSettings(result);
      setDraft(null);
      setNotice('Reddit disconnected. Its scheduled posting is off.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to disconnect Reddit.');
    } finally {
      setBusy(false);
    }
  }

  const canManage = Boolean(sessionToken);

  return (
    <main id="main" className="page-main social-agent-page reddit-automation-page" tabIndex={-1}>
      <nav className="social-provider-switch" aria-label="Social agents">
        <a href={`${SITE_BASE_URL}instagram-automation.html`}><Instagram size={16} /> Instagram Agent</a>
        <a className="active" href={`${SITE_BASE_URL}reddit-automation.html`} aria-current="page"><MessageCircle size={16} /> Reddit Agent</a>
      </nav>
      <a className="instagram-back-link" href={SITE_BASE_URL}>
        <ArrowLeft size={16} /> Back to ECO
      </a>
      <header className="social-agent-heading">
        <span className="eyebrow">ECO · REDDIT CONNECTOR</span>
        <h1><span className="gradient-text">Reddit Agent</span></h1>
        <p>Connect your own Reddit account, draft a post with AI, review it, then publish once or schedule daily.</p>
      </header>

      {!API_URL && (
        <section className="social-agent-alert" role="alert">
          Configure <code>VITE_REDDIT_WORKER_URL</code> as a GitHub Actions variable and rebuild the Pages site.
        </section>
      )}
      {notice && <p className="social-agent-notice" role="status"><CheckCircle2 size={17} />{notice}</p>}
      {error && <p className="social-agent-alert" role="alert">{error}</p>}

      <section className="social-agent-card">
        <div className="social-agent-card-heading">
          <MessageCircle size={20} />
          <div>
            <h2>Your Reddit account</h2>
            <p>{settings.connected ? `Connected as u/${settings.username}.` : 'Authorize identity and post submission for the account you choose.'}</p>
          </div>
        </div>
        <div className="social-agent-actions">
          <button className="primary-button" type="button" onClick={connectReddit} disabled={!API_URL || busy}>
            {busy ? <LoaderCircle className="spin" size={16} /> : <MessageCircle size={16} />}
            {settings.connected ? 'Connect another account' : 'Connect Reddit'}
          </button>
          {canManage && (
            <>
              <button className="secondary-button" type="button" onClick={() => void loadSettings(sessionToken)} disabled={busy}>Refresh status</button>
              <button className="secondary-button" type="button" onClick={disconnectReddit} disabled={busy}><LogOut size={16} /> Disconnect</button>
            </>
          )}
        </div>
        <p className="social-agent-help">Each Reddit account has separate settings, session access, and encrypted tokens. Your session is kept in this browser tab.</p>
      </section>

      <section className="social-agent-card">
        <div className="social-agent-card-heading">
          <Sparkles size={20} />
          <div><h2>Post settings</h2><p>Preview and publish manually, or enable one daily post after checking the community rules.</p></div>
        </div>
        <form className="social-agent-form" onSubmit={saveSettings}>
          <label className="social-agent-field">
            <span>Subreddit</span>
            <input value={settings.subreddit} onChange={(event) => setSettings({ ...settings, subreddit: event.target.value })} placeholder="technology (without r/)" maxLength={23} />
            <small>Use a community where your account is allowed to post.</small>
          </label>
          <label className="social-agent-field">
            <span>Daily post time · Africa/Casablanca</span>
            <input type="time" step={900} value={settings.time} onChange={(event) => setSettings({ ...settings, time: event.target.value })} />
          </label>
          <label className="social-agent-field">
            <span>Agent instructions</span>
            <textarea rows={5} value={settings.prompt} onChange={(event) => setSettings({ ...settings, prompt: event.target.value })} maxLength={3000} placeholder="Describe the kind of original, useful post you want drafted." />
            <small>The AI creates a draft; manual posts require confirmation. Daily publishing can be paused at any time.</small>
          </label>
          <label className="social-agent-toggle">
            <input type="checkbox" checked={settings.enabled} onChange={(event) => setSettings({ ...settings, enabled: event.target.checked })} />
            <span><strong>Automatically publish one post each day</strong><small>Keep this off until the account, subreddit, instructions, and preview are right.</small></span>
          </label>
          <div className="social-agent-actions">
            <button className="primary-button" type="submit" disabled={!canManage || busy}>
              {busy ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />} Save settings
            </button>
            <button className="secondary-button" type="button" onClick={generatePreview} disabled={!canManage || busy}>
              {busy ? <LoaderCircle className="spin" size={16} /> : <Sparkles size={16} />} Generate draft
            </button>
          </div>
        </form>
      </section>

      {draft && (
        <section className="social-agent-card social-agent-preview" aria-live="polite">
          <span className="eyebrow">REVIEW BEFORE PUBLISHING</span>
          <label className="social-agent-field"><span>Title</span><input value={draft.title} maxLength={300} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
          <label className="social-agent-field"><span>Post body</span><textarea rows={8} value={draft.selftext} onChange={(event) => setDraft({ ...draft, selftext: event.target.value })} /></label>
          <button className="primary-button" type="button" onClick={publishDraft} disabled={!canManage || busy || !settings.subreddit.trim()}>
            {busy ? <LoaderCircle className="spin" size={16} /> : <ExternalLink size={16} />} Publish reviewed post
          </button>
        </section>
      )}

      <section className="social-agent-card social-agent-status">
        <h2>Automation status</h2>
        {!canManage && <p>Connect a Reddit account to view its settings and activity.</p>}
        {canManage && (
          <>
            <p><strong>Account:</strong> {settings.connected ? `u/${settings.username}` : 'Not connected'}</p>
            <p><strong>Daily posting:</strong> {settings.enabled ? `On · ${settings.time} ${settings.timeZone} · r/${settings.subreddit}` : 'Off'}</p>
            <p><strong>Last result:</strong> {settings.lastMessage ?? settings.lastStatus}</p>
            {settings.lastPostUrl && <a href={settings.lastPostUrl} target="_blank" rel="noreferrer">Open most recent post <ExternalLink size={14} /></a>}
          </>
        )}
      </section>
      <p className="social-agent-legal">Reddit API access and community rules apply. Refresh tokens are encrypted by the Worker and never included in the static site. Review your drafts and follow Reddit’s policies.</p>
    </main>
  );
}
