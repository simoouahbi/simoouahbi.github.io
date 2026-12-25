import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { RefreshCw } from 'lucide-react';

interface ContributionDay {
  date: string;
  ecosystem: number;
  github?: number;
}

interface ContributionData {
  generatedAt: string;
  githubAvailable?: boolean;
  days: ContributionDay[];
}

const PUBLIC_CONTRIBUTION_API_BASE_URL = 'https://0661619230.com';

export function isContributionData(value: unknown): value is ContributionData {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.generatedAt === 'string' &&
    (candidate.githubAvailable === undefined || typeof candidate.githubAvailable === 'boolean') &&
    Array.isArray(candidate.days) &&
    candidate.days.length === 7 &&
    candidate.days.every((day) => {
      if (typeof day !== 'object' || day === null) return false;
      const contribution = day as Record<string, unknown>;
      return (
        typeof contribution.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(contribution.date) &&
        Number.isInteger(contribution.ecosystem) &&
        Number(contribution.ecosystem) >= 0 &&
        (contribution.github === undefined ||
          (Number.isInteger(contribution.github) && Number(contribution.github) >= 0))
      );
    })
  );
}

function hasGitHubData(data: ContributionData | null): boolean {
  return Boolean(
    data &&
      data.githubAvailable !== false &&
      data.days.every((day) => Number.isInteger(day.github) && Number(day.github) >= 0),
  );
}

export default function ContributionWeekEmbed({
  site,
}: {
  site: string;
}) {
  const [data, setData] = useState<ContributionData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshRequest, setRefreshRequest] = useState({ key: 0, force: false });
  const [headerElement, setHeaderElement] = useState<HTMLElement | null>(null);
  const githubAvailable = hasGitHubData(data);
  const statusLabel = loadError
    ? data
      ? 'Refresh failed'
      : 'Contributions unavailable'
    : loading
      ? data
        ? 'Refreshing'
        : 'Syncing'
      : data
        ? 'Updated'
        : 'Contributions unavailable';
  const statusTitle = loadError
    ? `${loadError}${data ? ` Last successful update ${new Date(data.generatedAt).toLocaleString()}.` : ''}`
    : data
      ? `Updated ${new Date(data.generatedAt).toLocaleString()}.`
      : statusLabel;

  useEffect(() => {
    setHeaderElement(document.querySelector<HTMLElement>('.eco-header'));
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(
      () => setRefreshRequest((current) => ({ key: current.key + 1, force: false })),
      15 * 60 * 1000,
    );
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoadError(null);
    setLoading(true);

    async function loadPublicContributions() {
      try {
        const refreshQuery = refreshRequest.force ? '?refresh=1' : '';
        const response = await fetch(
          `${PUBLIC_CONTRIBUTION_API_BASE_URL}/api/public/client-contributions/${encodeURIComponent(site)}${refreshQuery}`,
          { cache: 'no-store', signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Public contribution feed failed with HTTP ${response.status}.`);
        }
        const payload: unknown = await response.json();
        if (!isContributionData(payload)) {
          throw new Error('Public contribution data is invalid.');
        }
        setData(payload);
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof Error ? error.message : 'Public contributions could not be loaded.',
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadPublicContributions();
    return () => {
      controller.abort();
    };
  }, [site, refreshRequest]);

  return headerElement
    ? createPortal(
        <>
          <style>{`
        .eco-contribution-widget-shell { display: none !important; }
        @media (min-width: 1200px) {
          .eco-contribution-widget-shell {
            display: flex !important;
            order: 1;
            flex: 1 1 400px;
            min-width: 300px;
            max-width: 660px;
            height: 38px;
            margin: 0;
          }
          .eco-header > .header-side-right {
            order: 2;
            flex: 0 0 auto;
          }
          .eco-contribution-header {
            display: flex;
            align-items: center;
            gap: 0.35rem;
            width: 100%;
            height: 100%;
            padding: 0 0.4rem;
            overflow: hidden;
            border: 1px solid var(--border);
            border-radius: 0.55rem;
            background: var(--bg-raised, rgba(11, 13, 19, 0.94));
            color: var(--text);
            box-shadow: 0 0 8px var(--accent-glow, rgba(43, 159, 181, 0.2));
          }
          .eco-contribution-label {
            flex: 0 0 auto;
            font-size: 9px;
            font-weight: 700;
            white-space: nowrap;
          }
          .eco-contribution-sources {
            display: grid;
            flex: 0 0 auto;
            gap: 2px;
            font-size: 8px;
            line-height: 1;
            white-space: nowrap;
          }
          .eco-contribution-source-eco { color: var(--accent); }
          .eco-contribution-source-github { color: #aeb8ff; }
          .eco-contribution-days {
            display: grid;
            flex: 1;
            min-width: 0;
            grid-template-columns: repeat(7, minmax(0, 1fr));
            gap: 3px;
          }
          .eco-contribution-day {
            display: grid;
            min-width: 0;
            height: 30px;
            grid-template-rows: 1fr 1fr;
            align-items: center;
            justify-items: center;
            border: 1px solid var(--border);
            border-radius: 0.3rem;
            background: rgba(255, 255, 255, 0.04);
            line-height: 1;
            white-space: nowrap;
          }
          .eco-contribution-day-name { font-size: 8px; }
          .eco-contribution-day-counts {
            display: flex;
            gap: 3px;
            font-size: 8px;
            font-weight: 700;
          }
          .eco-contribution-day-eco { color: var(--accent); }
          .eco-contribution-day-github { color: #aeb8ff; }
          .eco-contribution-status {
            flex: 0 0 auto;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 0;
            background: transparent;
            color: ${loadError ? '#ff4d5e' : 'inherit'};
            cursor: pointer;
          }
          .eco-contribution-status:disabled { cursor: wait; opacity: 0.7; }
          .eco-contribution-status:focus-visible {
            outline: 2px solid var(--text);
            outline-offset: 2px;
          }
          .eco-contribution-status[aria-busy="true"] svg { animation: eco-contribution-spin 1s linear infinite; }
          @keyframes eco-contribution-spin { to { transform: rotate(360deg); } }
        }
        @media (max-width: 1199.98px) {
          :root {
            --header-total-height: calc(var(--header-height) + env(safe-area-inset-top, 0px) + 62px);
          }
          .eco-header {
            flex-wrap: wrap;
            align-content: flex-start;
            height: var(--header-total-height);
            gap: 0;
          }
          .eco-header > .eco-contribution-widget-shell {
            display: flex !important;
            order: 1;
            flex: 0 0 100%;
            width: 100%;
            min-width: 0;
            max-width: none;
            height: 60px;
            margin: 0;
            padding: 0 0.25rem 0.25rem;
          }
          .eco-contribution-header {
            display: grid;
            grid-template-columns: auto auto minmax(0, 1fr) auto;
            grid-template-rows: 18px 30px;
            gap: 1px 0.35rem;
            align-items: center;
            width: 100%;
            height: 100%;
            padding: 0 0.35rem;
            border: 1px solid var(--border);
            border-radius: 0.55rem;
            background: var(--bg-raised, rgba(11, 13, 19, 0.94));
            color: var(--text);
            box-shadow: 0 0 8px var(--accent-glow, rgba(43, 159, 181, 0.2));
          }
          .eco-contribution-label {
            grid-column: 1;
            grid-row: 1;
            font-size: 8px;
            font-weight: 700;
            white-space: nowrap;
          }
          .eco-contribution-sources {
            display: grid;
            grid-column: 2;
            grid-row: 1;
            gap: 2px;
            font-size: 7px;
            line-height: 1;
            white-space: nowrap;
          }
          .eco-contribution-source-eco { color: var(--accent); }
          .eco-contribution-source-github { color: #aeb8ff; }
          .eco-contribution-days {
            display: grid;
            grid-column: 1 / -1;
            grid-row: 2;
            min-width: 0;
            grid-template-columns: repeat(7, minmax(0, 1fr));
            gap: 2px;
          }
          .eco-contribution-day {
            display: grid;
            min-width: 0;
            height: 28px;
            grid-template-rows: 1fr 1fr;
            align-items: center;
            justify-items: center;
            border: 1px solid var(--border);
            border-radius: 0.3rem;
            background: rgba(255, 255, 255, 0.04);
            line-height: 1;
            white-space: nowrap;
          }
          .eco-contribution-day-name { font-size: 7px; }
          .eco-contribution-day-counts {
            display: flex;
            gap: 2px;
            font-size: 7px;
            font-weight: 700;
          }
          .eco-contribution-status {
            grid-column: 4;
            grid-row: 1;
            justify-self: end;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 0;
            background: transparent;
            color: ${loadError ? '#ff4d5e' : 'inherit'};
            cursor: pointer;
          }
          .eco-contribution-status:disabled { cursor: wait; opacity: 0.7; }
          .eco-contribution-status:focus-visible {
            outline: 2px solid var(--text);
            outline-offset: 2px;
          }
          .eco-contribution-status[aria-busy="true"] svg { animation: eco-contribution-spin 1s linear infinite; }
        }
        @media (max-width: 950px) {
          .eco-header .header-nav { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .eco-contribution-status[aria-busy="true"] svg { animation: none; }
        }
      `}</style>
          <div
            className="eco-contribution-widget-shell"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="eco-contribution-header"
              aria-label={`Last seven days of ECO and GitHub contributions for ${site}`}
            >
              <span className="eco-contribution-label">Last 7 days</span>
              <div className="eco-contribution-sources" aria-label="Contribution sources">
                <span className="eco-contribution-source-eco">{data ? 'ECO' : 'ECO unavailable'}</span>
                <span className="eco-contribution-source-github">
                  {githubAvailable ? 'GitHub' : 'GitHub unavailable'}
                </span>
              </div>
              <div className="eco-contribution-days" aria-label="Daily ECO and GitHub contributions">
                {Array.from({ length: 7 }, (_, index) => {
                  const day = data?.days[index];
                  const date = day?.date;
                  const dayName = date
                    ? new Intl.DateTimeFormat(undefined, {
                        weekday: 'short',
                        timeZone: 'UTC',
                      }).format(new Date(`${date}T00:00:00Z`))
                    : '—';
                  const ecoCount = day ? String(day.ecosystem) : '—';
                  const githubCount = githubAvailable ? String(day?.github) : '—';
                  const description = date
                    ? `${dayName}: ${ecoCount} ECO contributions; ${
                        githubAvailable
                          ? `${githubCount} GitHub contributions`
                          : 'GitHub contributions unavailable'
                      }`
                    : 'Contribution data unavailable';
                  return (
                    <span
                      className="eco-contribution-day"
                      key={date ?? index}
                      aria-label={description}
                      title={description}
                    >
                      <span className="eco-contribution-day-name">{dayName}</span>
                      <span className="eco-contribution-day-counts">
                        <span className="eco-contribution-day-eco">{ecoCount}</span>
                        <span aria-hidden="true">/</span>
                        <span className="eco-contribution-day-github">{githubCount}</span>
                      </span>
                    </span>
                  );
                })}
              </div>
              <button
                type="button"
                className="eco-contribution-status"
                aria-label={`Refresh contribution data. ${statusLabel}.`}
                aria-busy={loading}
                title={`${statusTitle} Click to refresh. GitHub counts are shown only when the API confirms they are available.`}
                disabled={loading}
                onClick={() =>
                  setRefreshRequest((current) => ({ key: current.key + 1, force: true }))
                }
              >
                <RefreshCw size={13} aria-hidden="true" />
              </button>
              <span className="visually-hidden" role="status" aria-live="polite">
                {statusLabel}. {githubAvailable ? 'GitHub contributions available.' : 'GitHub contributions unavailable.'}
              </span>
            </div>
          </div>
        </>,
        headerElement,
      )
    : null;
}
