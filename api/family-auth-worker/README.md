# Shared repository sign-in and follow service

This Cloudflare Worker provides GitHub sign-in and the shared follow-request service for the separate GitHub Pages repositories below. Do not deploy it with the repository-root `wrangler.jsonc`; that file belongs to the existing music-sync Worker.

See [CLIENT-SITE-ENVIRONMENT-MATRIX.md](./CLIENT-SITE-ENVIRONMENT-MATRIX.md) for the account-by-account site list, environment values, and the checklist for adding a new client.

Each standalone site origin is mapped to its repository owner's GitHub account. The organization mirrors share `https://0661619230.github.io`; their widgets identify the requested project site with `X-Client-Site`, which is restricted to registered account logins. All registered network owners can sign in on every listed site. Follow requests target the mapped site owner, and only that owner can accept or decline a request.

| Site | Owner | Allowed sign-ins |
| --- | --- | --- |
| `https://0661619230.com` | `simoouahbiGHALINOA` | All registered owners |
| `https://0661619230.github.io` | `simoouahbiGHALINOA` | All registered owners |
| `https://ecosystem-0661619230.github.io` | `ECOSYSTEM-0661619230` | All registered owners |
| `https://0661619230.github.io/ECOSYSTEM_<account>.github.io/` | Owner selected from the registered `X-Client-Site` | All registered owners |
| `https://simoouahbighalinoa.github.io/0661619230.github.io/` | `simoouahbiGHALINOA` | All registered owners |
| `ADALIGO.github.io` | `ADALIGO` | All registered owners |
| `adamghaliouahbi.github.io` | `ADAMGHALIOUAHBI` | All registered owners |
| `brandysocialsae.github.io` | `brandysocialsae` | All registered owners |
| `KhadijaChahmoud.github.io` | `KhadijaChahmoud` | All registered owners |
| `KhadijaDaughter.github.io` | `KhadijaDaughter` | All registered owners |
| `KhadijaSon.github.io` | `khadijaSon` | All registered owners |
| `Marociasong.github.io` | `Marociasong` | All registered owners |
| `noaouahbi.github.io` | `NoaOuahbi` | All registered owners |
| `simoouahbi.github.io` | `simoouahbi` | All registered owners |
| `simoouahbiGHALINOA.github.io` | `simoouahbiGHALINOA` | All registered owners |

The social API is:

- `GET /api/social/overview` returns the current site's public followers/following lists and, for the signed-in owner, pending requests.
- `GET /api/public/client-badges` returns cached GitHub profiles, organization membership, Ecosystem membership, and GitHub Stars program-directory status for all client accounts.
- Organization project pages send `X-Client-Site` so their shared Pages origin can select the correct registered owner.
- `POST /api/social/requests` sends a request to the owner associated with the caller's site.
- `POST /api/social/requests/{id}/respond` accepts or declines a request; only the target site owner may respond.
- `DELETE /api/social/follow` cancels the caller's pending request or removes an accepted follow.

The frontend must send `credentials: 'include'`. Requests only create a one-way follow when accepted; the owner can follow back separately.
The owner-only in-page inbox refreshes while visible every 30 seconds; this is not a browser push notification.

Private organization membership requires a server-side GitHub token with read-only organization-member access. Add it as a Worker secret, not a `wrangler.jsonc` variable:

```powershell
wrangler secret put GITHUB_ORGANIZATION_MEMBERS_TOKEN --config .\wrangler.jsonc
```

For classic personal access tokens, use the `read:org` scope. The token is only used by the Worker to query organization membership; it is never sent to client browsers. Without it, private memberships remain `unknown`.

The `ECO_PUBLIC_MEMBER_GITHUB_LOGINS` Worker variable controls which linked Ecosystem memberships are shown publicly. Add only usernames whose members have agreed to display the badge; it currently lists `simoouahbi`.

## Add a client account site

Client Pages sites are static and must not contain OAuth secrets, database URLs, signing keys, or Cloudflare tokens. The shared Worker and ECO app own the credentials; a new account site does not need its own GitHub OAuth app.

For each new account, update the shared registries before publishing:

1. In `api/family-auth-worker/index.mjs`, add the exact HTTPS origin and GitHub login to `SITE_OWNER_BY_ORIGIN`, and add its username and repository to `PUBLIC_BADGE_ACCOUNTS`. This enables the shared GitHub sign-in, social API CORS, and Worker badge directory. If the site is under `0661619230.github.io/<project>/`, also add its project path to `ORGANIZATION_PROJECT_SITE_OWNERS`.
2. In the ECO app repository, add the site ID, GitHub username, canonical origin, and repository owner to `apps/ecosystem/src/lib/community/public-contribution-sites.ts`. This registry powers the ECO database-backed client badge and contribution APIs.
3. Add the account to `NETWORK_SITES` in the client-site `src/components/SocialFollowWidget.tsx` copies so the site's owner appears in the shared follow directory. For an organization project path, update `ORGANIZATION_PROJECT_OWNER_BY_REPO` there as well.
4. Publish the Worker, ECO app, and Pages changes. Then verify the exact site origin is allowed and the account's GitHub login matches its ECO-linked GitHub account. A public ECO badge comes from an active ECO account; do not add a username to `ECO_PUBLIC_MEMBER_GITHUB_LOGINS` as a substitute for account registration. Only add it when the member has agreed to show that Worker badge.

### Environment configuration by service

| Service | Configuration | Per-client setup |
| --- | --- | --- |
| GitHub Pages site | `VITE_FAMILY_AUTH_API_URL` optionally overrides the shared Worker URL. Other optional feature variables used in some repositories are `VITE_API_BASE_URL`, `VITE_MUSIC_SYNC_URL`, `VITE_INSTAGRAM_WORKER_URL`, and `VITE_REDDIT_WORKER_URL`. | No secrets or OAuth client ID/secret. `VITE_*` values are public in the built JavaScript. Set only variables the repository's Pages workflow actually uses. |
| Shared auth Worker | Plain `vars` in `wrangler.jsonc`: `GITHUB_CLIENT_ID`, `GITHUB_CALLBACK_URL`, and `ECO_PUBLIC_MEMBER_GITHUB_LOGINS`. D1 binding: `AUTH_DB`. | Keep one shared OAuth app and D1 binding; add only account/origin registry entries for each client. |
| Shared auth Worker secrets | Required: `GITHUB_CLIENT_SECRET`. Optional: `GITHUB_ORGANIZATION_MEMBERS_TOKEN` for private membership checks. | Keep these as Cloudflare Worker secrets; never put them in site variables or source. Without the organization token, private membership can be `unknown`. |
| ECO app server | Production requires `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, and `ENCRYPTION_KEY`; set `APP_URL` to the production app URL. GitHub sign-in/linking uses `GITHUB_CLIENT_ID` + `GITHUB_CLIENT_SECRET` (or the supported `GITHUB_ID` + `GITHUB_SECRET` aliases). | Shared once by the ECO app deployment, not once per client site. The GitHub OAuth callback is `${APP_URL}/api/auth/oauth/github/callback`; private organization checks need the linked account's `read:org` permission. |
| GitHub Actions for Pages | `GITHUB_TOKEN` is supplied by GitHub. Contribution-feed workflows use `GITHUB_PAT` when configured and fall back to `GITHUB_TOKEN`. Some optional security-reporting workflows use `SEMGREP_APP_TOKEN` and `SEMGREP_DEPLOYMENT_ID`. | These are workflow-specific, not sign-in credentials. Add a secret only when the repository's workflow references it; Pages deployment itself uses GitHub's built-in token and Pages permissions. |

Keep the OAuth callbacks separate: the shared Worker uses the callback in `GITHUB_CALLBACK_URL` (`<WORKER_URL>/auth/github/callback`); the ECO app uses `${APP_URL}/api/auth/oauth/github/callback`. Do not replace either with a client Pages URL.

After deployment, verify the site with a signed-out `/api/auth/me` request (a `401` is expected, but it must include the requesting site's CORS origin), then check that the social overview is no longer rejected for origin and the public badge endpoint returns the new account. Confirm the contribution endpoint using that account's site ID. A successful static-site build alone does not verify these API registrations.

## 1. Sign in to the correct Cloudflare account

In a terminal, run:

```powershell
wrangler whoami
```

Confirm the account ID is `412129c771d1d128b3aa01c471123005`. The current local Wrangler login may show a different Simo account; do not create or deploy resources until the ID matches. If it does not match, run `wrangler logout`, then `wrangler login` and authenticate to the account that owns the `simoouahbi-github-io` Workers Build. Run `wrangler whoami` again before proceeding. The separate Worker config pins the build-log account ID so it cannot deploy into Khadija's account or the unrelated `simoouahbiGHALINOA` project.

### Optional 30-day API token for Wrangler

Workers Builds uses its own Cloudflare connection; this API token is only needed for local Wrangler commands. In Cloudflare, open **My Profile → API Tokens → Create Token → Custom token** and configure:

- Name: `simoouahbi-family-deploy-30d`
- Expiration: **30 days**
- Policy: **Allow**, **Account**, select only the account with ID `412129c771d1d128b3aa01c471123005`
- Permissions: **Workers Scripts: Edit** and **D1: Edit**. This service does not use R2.
- Do not select all accounts. Leave IP filtering unrestricted unless you know the fixed public IP from which Wrangler will run.

The Cloudflare token UI scopes these permissions to the selected account, not to one Worker. Store the token in a password manager and supply it only to Wrangler; never put it in Git, a Pages variable, or chat. If Wrangler reports an access error, confirm `wrangler whoami` and the selected account before changing permissions.

If a token has already been pasted into a chat, revoke it in **My Profile → API Tokens** and create a fresh token before continuing.

## 2. Create the D1 database

From the workspace root, explicitly target Simo's Cloudflare account:

```powershell
$env:CLOUDFLARE_ACCOUNT_ID = '412129c771d1d128b3aa01c471123005'
wrangler d1 create simoouahbi-family-auth --location weur
Remove-Item Env:\CLOUDFLARE_ACCOUNT_ID
```

Copy the returned database ID into `wrangler.jsonc`, replacing `REPLACE_WITH_D1_DATABASE_ID`. Apply the schema:

```powershell
Set-Location .\simoouahbi.github.io\api\family-auth-worker
wrangler d1 migrations apply simoouahbi-family-auth --remote --config .\wrangler.jsonc
```

## 3. Deploy once to obtain the Worker URL

The first deployment can run without OAuth credentials; sign-in endpoints remain unavailable until step 4, while `/healthz` is available for verification.

```powershell
wrangler deploy --config .\wrangler.jsonc
```

Copy the resulting `workers.dev` URL. The callback URL is:

```text
<WORKER_URL>/auth/github/callback
```

## 4. GitHub OAuth app

The shared OAuth app is registered under **Simoouahbi**. Its public Client ID and callback URL are set in `wrangler.jsonc`; its Client Secret must be configured as a Cloudflare Worker secret. It authenticates the eleven unique owners listed above. Do not create another OAuth app or put the Client Secret in this repository.

Set or rotate the required secret from the Worker directory; Wrangler prompts for its value:

```powershell
wrangler secret put GITHUB_CLIENT_SECRET --config .\wrangler.jsonc
```

Never pass the secret as a command-line argument, commit it, or paste it into chat.

## 5. Point the Pages builds to the shared Worker

The protected-users frontends default to the shared Worker URL, so `VITE_FAMILY_AUTH_API_URL` is optional. If an override is needed, set it to the Worker URL without a trailing slash. The existing `VITE_API_BASE_URL` remains unchanged for the other site APIs. The `0661619230.github.io` project site is hosted under the `simoouahbighalinoa.github.io` origin and returns to that project path after sign-in.

## 6. Apply and verify

From the Worker directory:

```powershell
wrangler d1 migrations apply simoouahbi-family-auth --remote --config .\wrangler.jsonc
node --test .\index.test.mjs
curl.exe -i <WORKER_URL>/healthz
```

The follow tables are added by migration `0002_social_follows.sql`. A signed-out `/api/auth/me` request returning `401` is normal; after sign-in it should return `200`. The Pages deployment in each listed repository must include the follow widget before that site exposes the feature.
