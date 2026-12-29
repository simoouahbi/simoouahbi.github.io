import { ArrowUpRight, House } from 'lucide-react';
import {
  AccountBadges,
  ClientAccountBadgesProvider,
  getAccountAvatarUrl,
  useClientAccountBadges,
} from './components/ClientAccountBadges';
import { TRUSTED_FRIEND_SITES } from './socialNetwork';
import './TrustedFriendsPage.css';

function TrustedFriendsDirectory() {
  const { badgesByUsername, loading, error } = useClientAccountBadges();

  return (
    <main id="main" className="page-main trusted-friends-page" tabIndex={-1}>
      <header className="trusted-friends-heading">
        <div>
          <span className="eyebrow">ECOSYSTEM SOCIAL NETWORK</span>
          <h1>Trusted friends &amp; social sites</h1>
          <p>Browse all {TRUSTED_FRIEND_SITES.length} sites in the ecosystem and visit each profile.</p>
        </div>
        <a className="secondary-button trusted-friends-back" href="./">
          <House size={16} /> Back to site
        </a>
      </header>

      {error && <p className="trusted-friends-status" role="status">Account badges are unavailable: {error}</p>}

      <section className="trusted-friends-grid" aria-label="All trusted friend sites">
        {TRUSTED_FRIEND_SITES.map((site) => {
          const badgeUsername = site.badgeUsername === undefined ? site.login : site.badgeUsername;
          const account = badgeUsername ? badgesByUsername.get(badgeUsername.toLowerCase()) : undefined;

          return (
            <article className="trusted-friends-card" key={site.login}>
              <a className="trusted-friends-site-link" href={site.url}>
                <img
                  src={getAccountAvatarUrl(account, site.avatarUrl, badgeUsername ?? site.login)}
                  alt=""
                  loading="lazy"
                />
                <span className="trusted-friends-site-name">{site.label}</span>
                <span className="trusted-friends-visit">Visit site <ArrowUpRight size={14} /></span>
              </a>
              {badgeUsername && (
                <AccountBadges
                  username={badgeUsername}
                  account={account}
                  loading={loading}
                />
              )}
              <a className="trusted-friends-repository" href={site.repositoryUrl} target="_blank" rel="noreferrer">
                View source repository <ArrowUpRight size={13} />
              </a>
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default function TrustedFriendsPage() {
  return (
    <ClientAccountBadgesProvider>
      <TrustedFriendsDirectory />
    </ClientAccountBadgesProvider>
  );
}
