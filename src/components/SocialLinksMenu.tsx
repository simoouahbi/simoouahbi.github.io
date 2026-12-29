import { useRef } from 'react';
import { Activity, ArrowUpRight, Dumbbell, Instagram, Linkedin, Music2, Plus, X, Youtube } from 'lucide-react';
import './SocialLinksMenu.css';

type SocialLinkKey = 'instagram' | 'linkedin' | 'tiktok' | 'youtube' | 'hyresult' | 'hytrain';

type SocialLinksMenuProps = {
  links?: Partial<Record<SocialLinkKey, string>>;
};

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

  return (
    <>
      <button
        className="secondary-button hero-cta social-links-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-controls="social-links-dialog"
        onClick={() => dialogRef.current?.showModal()}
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
            const href = links[key];
            const contents = (
              <>
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
                {href ? (
                  <ArrowUpRight className="social-links-external" size={14} aria-hidden="true" />
                ) : (
                  <span className="social-links-coming-soon-label">Coming soon</span>
                )}
              </>
            );

            return href ? (
              <a className="social-links-item" href={href} key={key} target="_blank" rel="noreferrer">
                {contents}
              </a>
            ) : (
              <span className="social-links-item social-links-coming-soon" key={key} aria-disabled="true">
                {contents}
              </span>
            );
          })}
        </div>
      </dialog>
    </>
  );
}
