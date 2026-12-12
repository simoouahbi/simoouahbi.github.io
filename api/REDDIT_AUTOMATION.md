# Reddit automation setup

Each account repository serves its own Reddit dashboard at `/reddit-automation.html`. OAuth, encrypted refresh-token storage, AI draft generation, posting, and the daily scheduler run in the shared `eco-reddit-automation` Cloudflare Worker. Reddit and Instagram use separate Workers, app credentials, Durable Objects, encryption keys, and per-account settings.

Each user connects their own Reddit account. Their settings and encrypted refresh token are keyed to the authenticated Reddit username; disconnecting one account does not affect another. The dashboard can generate a draft, let the user edit it, and publish only after an explicit confirmation. Daily publishing is separately opt-in.

## One provider app for all repository sites

All 11 site deployments use the same Reddit Worker and developer app. They have 10 distinct origins because the `0661619230.github.io` project site is hosted under the `simoouahbighalinoa.github.io/0661619230.github.io/` path. The Worker returns OAuth sessions to the site that started the connection. They do not each need a separate Reddit developer app or Reddit client ID/secret:

- Use **one Reddit web app** for the central `eco-reddit-automation` Worker.
- Every repository account can authorize its own Reddit username through that same app.
- The Worker keeps settings and encrypted refresh tokens isolated by authenticated Reddit username.
- Keep `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET`, and `REDDIT_ENCRYPTION_KEY` only in the central Worker secrets.

Creating a separate Worker, callback URL, and Reddit app for every GitHub repository would duplicate credentials and make account isolation harder. Add any new site origin to `ALLOWED_ORIGINS` in `wrangler.reddit.jsonc` before deploying the Worker.

## Requirements

- A Reddit developer app with **web app** type and a redirect URI matching the Worker callback exactly.
- The app must have access to Reddit OAuth scopes `identity` and `submit`.
- Reddit must permit your account and app to use OAuth/API posting. App creation, API access, and rate limits are controlled by Reddit.
- Follow Reddit's API terms, subreddit rules, and spam policies. Automated posts may be removed or rate-limited by Reddit.

Revoking authorized apps does not create a new developer-app client ID or necessarily change Reddit's developer-app creation limit. If Reddit reports that its maximum number of clients has been reached, use an existing eligible web app or resolve the limit through Reddit's official developer support. Do not enter Reddit account passwords or reuse another person's credentials.

Review Reddit's current [OAuth documentation](https://www.reddit.com/dev/api/oauth/) and [Responsible Builder Policy](https://redditinc.com/policies/developer-terms).

## 1. Configure a Reddit web app

1. Sign in to the Reddit account that owns the developer app.
2. Open [Reddit app preferences](https://www.reddit.com/prefs/apps).
3. Select **create another app...**.
4. Choose **web app**.
5. Enter a name and description.
6. Set the redirect URI to exactly:

```text
https://eco-reddit-automation.simoouahbi-483.workers.dev/oauth/callback
```

7. Save the app.

On the app card, Reddit shows the **client ID** as the short string directly under the app name. The **secret** is shown in the app card's `secret` field. Copy them only into the Worker secrets below; do not put them in a repository, GitHub Actions variable, Pages build, or chat.

These are app credentials, not your Reddit username or password. If Reddit reports that the maximum number of clients has been reached, revoking authorized user apps does not remove developer-app client limits. Use an existing eligible web app or resolve the limit through Reddit's official developer support; the Worker cannot bypass Reddit's app creation limit.

## 2. Deploy the independent Worker

From `simoouahbi.github.io`:

```powershell
npm run reddit:deploy
```

Set the Reddit app credentials and a fresh random 32-byte encryption key encoded as Base64:

```powershell
npx --yes --package=wrangler@4.168.0 --package=@napi-rs/keyring@1.3.0 wrangler secret put REDDIT_CLIENT_ID --config wrangler.reddit.jsonc
npx --yes --package=wrangler@4.168.0 --package=@napi-rs/keyring@1.3.0 wrangler secret put REDDIT_CLIENT_SECRET --config wrangler.reddit.jsonc
npx --yes --package=wrangler@4.168.0 --package=@napi-rs/keyring@1.3.0 wrangler secret put REDDIT_ENCRYPTION_KEY --config wrangler.reddit.jsonc
```

Generate a key locally if needed:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Keep all three values private. Never place them in GitHub Pages, source code, or chat. Do not replace `REDDIT_ENCRYPTION_KEY` after users connect; stored refresh tokens would no longer be decryptable.

## 3. Configure GitHub Pages

The page uses the shared Worker URL by default. To override it, set this GitHub Actions variable in a Pages repository:

| Name | Value |
| --- | --- |
| `VITE_REDDIT_WORKER_URL` | `https://eco-reddit-automation.simoouahbi-483.workers.dev` |

Use the actual Worker URL shown by Wrangler if your account uses a different Workers subdomain, and update the Reddit app's redirect URI to match. Rebuild Pages after changing the variable. The local dashboard path is:

```text
https://<account>.github.io/reddit-automation.html
```

## 4. Connect and use

1. Connect the Reddit account that should publish.
2. Enter a subreddit where the account may post, then save settings.
3. Generate a draft, review and edit it, and confirm **Publish reviewed post** for a one-time post.
4. To schedule one daily post, enable automatic posting and save. The default time is 09:00 Africa/Casablanca; the schedule is checked every 15 minutes.

Preview generation never publishes. Automatic posting stays off until explicitly enabled. Reddit and subreddit rules still apply to every generated or scheduled post.
