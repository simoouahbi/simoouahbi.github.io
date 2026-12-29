import { Activity, ArrowUpRight, ChevronDown, Dumbbell, Instagram, Linkedin, Music2, Youtube } from 'lucide-react';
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
  return (
    <details className="social-links-menu">
      <summary className="secondary-button hero-cta social-links-trigger">
        <span>More links</span>
        <ChevronDown size={15} aria-hidden="true" />
      </summary>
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
    </details>
  );
}
