# Instagram automation setup

The GitHub Pages site is static. OAuth, encrypted token storage, caption generation, photo publishing, and the daily scheduler run in a separate Cloudflare Worker. The Instagram Worker is independent from Reddit and uses its own app credentials, Durable Object, encryption key, and per-account settings.

Publishing uses Meta's official Instagram API with Instagram Login. It supports scheduled single-photo posts from public JPEG URLs; it does not automate the Instagram website or create accounts.

## One provider app for all repository sites

The GitHub Pages repositories are frontends that link to this central dashboard. They do not each need a separate Meta app or separate Instagram app credentials:

- Use **one Meta Business app** for the central `eco-instagram-automation` Worker.
- Every repository account can authorize its own Instagram Professional account through that same app.
- The Worker keeps settings and encrypted tokens isolated by Instagram user ID.
- Keep `INSTAGRAM_CLIENT_ID`, `INSTAGRAM_CLIENT_SECRET`, and `INSTAGRAM_ENCRYPTION_KEY` only in the central Worker secrets.

Creating a separate Worker, callback URL, and Meta app for every GitHub repository would duplicate credentials and make account isolation harder. Use one app per provider unless a repository intentionally needs a separate provider deployment.

## Requirements

- The Instagram account must be a **Professional** account: Business or Creator. A personal account cannot publish through this API until it is converted.
- The Meta app must include the Instagram API with Instagram Login and the `instagram_business_basic` and `instagram_business_content_publish` permissions.
- Instagram must be able to fetch the image URL without signing in. The publishing API supports JPEG for image posts.
- In Development mode, each Instagram account must have a role/tester access in the Meta app. General access may require Meta App Review and Advanced Access.
- Every visitor authorizes their own Instagram account. Settings and encrypted tokens are isolated per Instagram user ID.

Review Meta's current [Instagram content publishing documentation](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/) and [Instagram Login documentation](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/) before enabling posts.

## 1. Create and configure a Meta app

1. Convert the Instagram account to Business or Creator in Instagram's account settings if it is currently personal.
2. Sign in to the Meta developer account that will own the app.
3. Open [Meta for Developers](https://developers.facebook.com/apps/) and select **Create App**.
4. Choose **Other** for the use case and **Business** for the app type, then enter an app name and contact email.
5. In the app dashboard, add the **Instagram** product and select **API setup with Instagram login**.
6. Configure the Instagram OAuth redirect URI to exactly:

   ```text
   https://eco-instagram-automation.simoouahbi-483.workers.dev/oauth/callback
   ```

7. Request only `instagram_business_basic` and `instagram_business_content_publish` for this publisher.
8. Add the Instagram accounts that need access as app testers/developers while the Meta app is in Development mode. Complete Meta's review and access steps before connecting other accounts.

Open **App settings > Basic** in the Meta app dashboard and copy the **App ID** and **App Secret**. If the Instagram Login configuration displays separate **Instagram App ID** and **Instagram App Secret** labels, copy those values instead. These are app credentials, not Instagram passwords or Instagram user IDs. Copy them only into the Worker secrets below.

## 2. Deploy the independent Worker

From `simoouahbi.github.io`:

```powershell
npm run instagram:deploy
```

Set these Worker secrets when prompted. Use the Instagram App ID, Instagram App Secret, and a fresh random 32-byte encryption key encoded as Base64:

```powershell
npx --yes --package=wrangler@4.168.0 --package=@napi-rs/keyring@1.3.0 wrangler secret put INSTAGRAM_CLIENT_ID --config wrangler.instagram.jsonc
npx --yes --package=wrangler@4.168.0 --package=@napi-rs/keyring@1.3.0 wrangler secret put INSTAGRAM_CLIENT_SECRET --config wrangler.instagram.jsonc
npx --yes --package=wrangler@4.168.0 --package=@napi-rs/keyring@1.3.0 wrangler secret put INSTAGRAM_ENCRYPTION_KEY --config wrangler.instagram.jsonc
```

Generate a new encryption key locally if needed:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Keep all three values private. Do not put them in GitHub, the Pages build, source files, or chat. Do not replace `INSTAGRAM_ENCRYPTION_KEY` after connecting: saved tokens would no longer be decryptable.

`INSTAGRAM_GRAPH_API_VERSION` is a non-secret Worker variable in `wrangler.instagram.jsonc`; update it to a currently supported Meta Graph API version before deploying if Meta has retired the configured version.

## 3. Configure GitHub Pages

In the `simoouahbi/simoouahbi.github.io` repository, set this GitHub Actions **variable**:

| Name                        | Value                                                         |
| --------------------------- | ------------------------------------------------------------- |
| `VITE_INSTAGRAM_WORKER_URL` | `https://eco-instagram-automation.simoouahbi-483.workers.dev` |

This is a public service URL, not a credential. Rebuild/deploy Pages after setting it. The dashboard is at:

```text
https://simoouahbi.github.io/instagram-automation.html
```

## 4. Connect and use the dashboard

1. Connect the configured Instagram Business/Creator account using the Meta authorization page.
2. Add at least one publicly accessible JPEG URL and save settings.
3. Generate a caption preview, review/edit the caption, then confirm **Publish reviewed post now** for a one-time post.
4. To schedule one daily post, add at least two image URLs, choose the time and IANA time zone, enable the schedule, and save. The Worker rotates through the URL list and attempts no more than one scheduled post per local day.

AI caption generation receives the prompt and URL only; it does not inspect the image itself. A preview is never published. Automatic publishing remains off until explicitly enabled in the dashboard.
