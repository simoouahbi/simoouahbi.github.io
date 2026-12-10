# Reddit automation setup

The GitHub Pages dashboard is static. OAuth, encrypted refresh-token storage, AI draft generation, posting, and the daily scheduler run in a dedicated Cloudflare Worker. Reddit and Instagram use separate Workers, app credentials, Durable Objects, encryption keys, and per-account settings.

Each user connects their own Reddit account. Their settings and encrypted refresh token are keyed to the authenticated Reddit username; disconnecting one account does not affect another. The dashboard can generate a draft, let the user edit it, and publish only after an explicit confirmation. Daily publishing is separately opt-in.

## Requirements

- A Reddit developer app with **web app** type and a redirect URI matching the Worker callback exactly.
- The app must have access to Reddit OAuth scopes `identity` and `submit`.
- Reddit must permit your account and app to use OAuth/API posting. App creation, API access, and rate limits are controlled by Reddit.
- Follow Reddit's API terms, subreddit rules, and spam policies. Automated posts may be removed or rate-limited by Reddit.

Revoking authorized apps does not create a new developer-app client ID or necessarily change Reddit's developer-app creation limit. If Reddit reports that its maximum number of clients has been reached, use an existing eligible web app or resolve the limit through Reddit's official developer support. Do not enter Reddit account passwords or reuse another person's credentials.

Review Reddit's current [OAuth documentation](https://www.reddit.com/dev/api/oauth/) and [Responsible Builder Policy](https://redditinc.com/policies/developer-terms).

## 1. Configure a Reddit web app

In Reddit's app preferences, create or select a **web app** and set its redirect URI to:

```text
https://eco-reddit-automation.simoouahbi-483.workers.dev/oauth/callback
```

Use the app's client ID and secret. These are app credentials, not your Reddit username or password. If you cannot create an app because Reddit reports its client limit, the Worker cannot bypass that restriction.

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

Set this GitHub Actions variable in the `simoouahbi/simoouahbi.github.io` repository:

| Name | Value |
| --- | --- |
| `VITE_REDDIT_WORKER_URL` | `https://eco-reddit-automation.simoouahbi-483.workers.dev` |

Use the actual Worker URL shown by Wrangler if your account uses a different Workers subdomain, and update the Reddit app's redirect URI to match. Rebuild Pages after configuring the variable. The dashboard is:

```text
https://simoouahbi.github.io/reddit-automation.html
```

## 4. Connect and use

1. Connect the Reddit account that should publish.
2. Enter a subreddit where the account may post, then save settings.
3. Generate a draft, review and edit it, and confirm **Publish reviewed post** for a one-time post.
4. To schedule one daily post, enable automatic posting and save. The default time is 09:00 Africa/Casablanca; the schedule is checked every 15 minutes.

Preview generation never publishes. Automatic posting stays off until explicitly enabled. Reddit and subreddit rules still apply to every generated or scheduled post.
