import { useRef, useState } from 'react';
import { Activity, ArrowUpRight, Dumbbell, Instagram, Linkedin, Music2, Plus, X, Youtube } from 'lucide-react';
import './SocialLinksMenu.css';

type SocialLinkKey = 'instagram' | 'linkedin' | 'tiktok' | 'youtube' | 'hyresult' | 'hytrain';

type SocialLinksMenuProps = {
  links?: Partial<Record<SocialLinkKey, string>>;
};

type InstagramPublicStatus =
  | { connected: false; username: null; avatarUrl: null }
  | { connected: true; username: string; avatarUrl: string | null };

type InstagramConnectionStatus =
  | { kind: 'loading' | 'not-connected' | 'unavailable' }
  | { kind: 'connected'; username: string; avatarUrl: string | null };

const INSTAGRAM_PUBLIC_STATUS_URL =
  'https://eco-instagram-automation.simoouahbi-483.workers.dev/api/instagram/public-status';

function isInstagramPublicStatus(value: unknown): value is InstagramPublicStatus {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('connected' in value) ||
    !('username' in value) ||
    !('avatarUrl' in value)
  ) {
    return false;
  }
  if (value.connected === false) return value.username === null && value.avatarUrl === null;
  return (
    value.connected === true &&
    typeof value.username === 'string' &&
    (typeof value.avatarUrl === 'string' || value.avatarUrl === null)
  );
}

function safeInstagramAvatarUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'tiktok', label: 'TikTok', Icon: Music2 },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'hyresult', label: 'Hyresult', Icon: Activity },
  { key: 'hytrain', label: 'HYTRAIN', Icon: Dumbbell },
] as const;

export function SocialLinksMenu({ links = {} }: SocialLinksMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [instagramStatus, setInstagramStatus] = useState<InstagramConnectionStatus>({
    kind: 'loading',
  });

  async function loadInstagramStatus() {
    setInstagramStatus({ kind: 'loading' });
    try {
      const response = await fetch(INSTAGRAM_PUBLIC_STATUS_URL, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Instagram status request failed (${response.status}).`);
      const payload: unknown = await response.json();
      if (!isInstagramPublicStatus(payload)) throw new Error('Instagram status response was invalid.');
      setInstagramStatus(
        payload.connected
          ? {
              kind: 'connected',
              username: payload.username,
              avatarUrl: safeInstagramAvatarUrl(payload.avatarUrl),
            }
          : { kind: 'not-connected' },
      );
    } catch {
      setInstagramStatus({ kind: 'unavailable' });
    }
  }

  return (
    <>
      <button
        className="secondary-button hero-cta social-links-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-controls="social-links-dialog"
        onClick={() => {
          dialogRef.current?.showModal();
          void loadInstagramStatus();
        }}
      >
        <span>More links</span>
        <Plus size={15} aria-hidden="true" />
      </button>
      <dialog
        className="social-links-dialog"
        id="social-links-dialog"
        ref={dialogRef}
        aria-labelledby="social-links-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="social-links-dialog-header">
          <div>
            <p>Social and athlete profiles</p>
            <h2 id="social-links-title">More links</h2>
          </div>
          <button
            className="social-links-close"
            type="button"
            aria-label="Close social links"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="social-links-popup" role="group" aria-label="Social and athlete profiles">
          {SOCIAL_PLATFORMS.map(({ key, label, Icon }) => {
            const isInstagram = key === 'instagram';
            const instagramProfileHref =
              isInstagram && instagramStatus.kind === 'connected'
                ? `https://www.instagram.com/${encodeURIComponent(instagramStatus.username)}/`
                : undefined;
            const href = instagramProfileHref || links[key];
            const contents = (
              <>
                <Icon size={18} aria-hidden="true" />
                <span className={isInstagram ? 'social-links-copy social-links-copy-instagram' : 'social-links-copy'}>
                  <span>{label}</span>
                  {isInstagram && (
                    <span className="social-links-instagram-connection" aria-live="polite">
                      {instagramStatus.kind === 'connected' && instagramStatus.avatarUrl && (
                        <img
                          className="social-links-instagram-avatar"
                          src={instagramStatus.avatarUrl}
                          alt={`${instagramStatus.username} Instagram profile`}
                          referrerPolicy="no-referrer"
                        />
                      )}
                      {instagramStatus.kind === 'connected' ? (
                        <>
                          <span className="social-links-connected-badge">Connected</span>
                          <span>@{instagramStatus.username}</span>
                        </>
                      ) : instagramStatus.kind === 'loading' ? (
                        'Checking account...'
                      ) : instagramStatus.kind === 'not-connected' ? (
                        'No account linked to this site'
                      ) : (
                        'Connection status unavailable'
                      )}
                    </span>
                  )}
                </span>
                {isInstagram && (
                  <span className="social-links-integrated-badge" title="Instagram integration is available">
                    Integrated
                  </span>
                )}
                {href ? (
                  <ArrowUpRight className="social-links-external" size={14} aria-hidden="true" />
                ) : (
                  <span className="social-links-coming-soon-label">Coming soon</span>
                )}
              </>
            );

            return href ? (
              <a
                className={`social-links-item${isInstagram ? ' social-links-item-instagram' : ''}`}
                href={href}
                key={key}
                target="_blank"
                rel="noreferrer"
              >
                {contents}
              </a>
            ) : (
              <span
                className={`social-links-item social-links-coming-soon${isInstagram ? ' social-links-item-instagram' : ''}`}
                key={key}
                aria-disabled="true"
              >
                {contents}
              </span>
            );
          })}
        </div>
      </dialog>
    </>
  );
}
