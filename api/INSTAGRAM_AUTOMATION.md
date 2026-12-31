# Instagram automation setup

The GitHub Pages site is static. OAuth, encrypted token storage, caption generation, photo publishing, and the daily scheduler run in a separate Cloudflare Worker. The Instagram Worker is independent from Reddit and uses its own app credentials, Durable Object, encryption key, and per-account settings.

Publishing uses Meta's official Instagram API with Unified Login. The login dialog offers both Instagram and Facebook sign-in; `prompt=login` ensures users see both choices. It supports scheduled single-photo posts and Reels from public media URLs; it does not automate the Instagram website or create accounts.

The dashboard can upload up to 10 media files per account; the library supports up to 30 total public URLs. JPEG uploads are limited to 7 MiB, and MP4/MOV uploads to 50 MiB. PNG and WebP photos are converted in the browser to JPEG; unsupported audio such as MP3 is rejected. Uploaded files are served from the Worker at public, unguessable URLs so Meta can fetch them. Video files are stored in 4 MiB chunks and support HTTP byte-range requests for media processing. Only upload media intended to be publicly viewable. Removing a saved URL deletes its Worker-hosted copy immediately, clears any scheduled post assignment, and persists the removal before the dashboard confirms success. Disconnecting the account also deletes uploaded and generated media.

Each account can configure up to 10 post slots with a distinct time down to the minute. Every slot stores its own optional publication date, photo or Reel assignment, title, description, hashtags, alternative text (photo only), caption, image-generation prompt, and optional post-publish boost reminder. A selected date makes that post a one-time publication; leaving the date blank repeats it daily. If the caption is blank, the Worker composes one from title, description, and hashtags; if those are also blank it may ask Workers AI for a caption. A manual photo or video with its own caption/details can publish without image-generation quota. The Worker checks schedules every minute.

FLUX.2 Klein 9B generates a fresh JPEG only for photo slots without manually assigned media: daily slots and date-specific slots due that day when daily generation is enabled. Future-dated posts do not consume image-generation calls until their selected date. The generated batch replaces the previous batch only after all due images are generated successfully. Manual generation is available from the dashboard; failures are shown in the account status. A failed AI image generation does not block a separate due manual photo or video post.

FLUX.2 Klein 9B requires multipart form input even for prompt-only generation. The Worker serializes the prompt and 1024×1024 dimensions as multipart data for the Workers AI binding.

Cloudflare Workers AI has a shared free daily allocation of 10,000 neurons. If the allocation is exhausted, image generation and caption previews return an actionable HTTP 429 and resume after the quota resets. The Worker does not enable paid usage automatically. If paid usage is separately enabled in Cloudflare, the published FLUX.2 Klein 9B rate is approximately $0.015 per 1024×1024 image; actual billed usage can vary. Monitor account usage in the Cloudflare Workers AI dashboard.

Automatic Instagram publishing is off until explicitly enabled. When enabled, every scheduled slot publishes only its own assigned/generated media and caption at its configured local time. Reels use Meta's `REELS` media container with `video_url`; photos use JPEG `image_url` and can include `alt_text`. The Worker records attempted post IDs per local date to avoid duplicates and checks Meta's publishing limit before each post.

The optional **Remind me to review boosting after publish** setting only links to Meta Business Suite after successful publication. It does not create an ad, call the Ads API, or spend money. Any actual promotion is a separate action that may require an ad budget.

## One provider app for all repository sites

Each account repository serves its own Instagram dashboard at `/instagram-automation.html`. All 11 site deployments use the shared `eco-instagram-automation` Worker and one Meta app; they have 10 distinct origins because the `0661619230.github.io` project site is hosted under the `simoouahbighalinoa.github.io/0661619230.github.io/` path. The Worker returns OAuth sessions to the site that started the connection. The repositories do not need separate Meta apps or Instagram app credentials:

- Use **one Meta Business app** for the central `eco-instagram-automation` Worker.
- Every repository account can authorize its own Instagram Professional account through that same app.
- The Worker keeps settings and encrypted tokens isolated by Instagram account ID.
- Keep `INSTAGRAM_CLIENT_ID`, `INSTAGRAM_CLIENT_SECRET`, and `INSTAGRAM_ENCRYPTION_KEY` only in the central Worker secrets.

Creating a separate Worker, callback URL, and Meta app for every GitHub repository would duplicate credentials and make account isolation harder. Add any new site origin to `ALLOWED_ORIGINS` in `wrangler.instagram.jsonc` before deploying the Worker.

## Requirements

- The Instagram account must be a **Professional** account: Business or Creator. A personal account cannot publish through this API until it is converted.
- The app must use **Instagram API with Unified Login** and request `instagram_basic` and `instagram_content_publish`.
- Unified Login can use Instagram or Facebook credentials and does not require the Instagram professional account to be linked to a Facebook Page. The client's business portfolio is required.
- Instagram must be able to fetch each media URL without signing in. Still-image posts require JPEG; Reels accept video URLs subject to Meta's format, duration, size, and aspect-ratio rules.
- The dashboard accepts JPEG (7 MiB), MP4, and MOV (50 MiB) uploads and hosts them in the SQLite-backed Instagram Durable Object; PNG/WebP are converted to JPEG. Uploaded URLs are public to anyone who has the unguessable URL.
- In Development mode, each Instagram account must have a role/tester access in the Meta app. General access may require Meta App Review and Advanced Access.
- Every visitor authorizes their own Instagram account. Settings and encrypted tokens are isolated per Instagram user ID.
- The public More Links badge shows the connected username and profile photo only on the site that started that account's OAuth flow. It never exposes access tokens or publishing settings.

Review Meta's [Instagram API with Unified Login documentation](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login), [permissions](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions), and [content publishing documentation](https://developers.facebook.com/documentation/instagram-platform/content-publishing) before enabling posts.

## 1. Configure the Meta app

1. Use the existing business-owned Meta app with the **Manage messaging & content on Instagram** use case and **API setup with Unified Login**. Meta recommends this flow for new integrations; no second app is needed.
2. Select or create a **Facebook Login for Business** configuration compatible with Instagram Login. Request only `instagram_basic` (read the account identity) and `instagram_content_publish` (publish posts).
3. Set the configuration's redirect URL to this exact URI:

   ```text
   https://eco-instagram-automation.simoouahbi-483.workers.dev/oauth/callback
   ```

4. Use the configuration ID shown by Meta as `INSTAGRAM_CONFIG_ID` in `wrangler.instagram.jsonc`. The configuration ID is not a secret.
5. In Development mode, the account owner must have a role on the app and full control of the client business portfolio. Complete Meta App Review and request Advanced Access before onboarding clients without app roles.

Use the Meta app's **App ID** and **App Secret**. The app ID and configuration ID are public identifiers; the secret remains encrypted in Cloudflare. The Worker opens Meta's Facebook Login for Business dialog with `prompt=login`, which presents both **Log in with Instagram** and **Log in with Facebook**. Select Instagram to connect without a Facebook Page. Existing direct Instagram Login tokens are not compatible; reconnect each account through Unified Login.

## 2. Deploy the independent Worker

From `simoouahbi.github.io`:

```powershell
npm run instagram:deploy
```

Set these Worker secrets when prompted. The Meta App ID and Unified Login configuration ID are non-secret variables in `wrangler.instagram.jsonc`; use the Meta App Secret and the existing encryption key:

```powershell
npx --yes --package=wrangler@4.168.0 --package=@napi-rs/keyring@1.3.0 wrangler secret put INSTAGRAM_CLIENT_SECRET --config wrangler.instagram.jsonc
```

Generate a new encryption key locally if needed:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Keep all three values private. Do not put them in GitHub, the Pages build, source files, or chat. Do not replace `INSTAGRAM_ENCRYPTION_KEY` after connecting: saved tokens would no longer be decryptable.

`INSTAGRAM_GRAPH_API_VERSION` is a non-secret Worker variable in `wrangler.instagram.jsonc`. Update it only when Meta changes the supported Graph API version.

## 3. Configure GitHub Pages

The page uses the shared Worker URL by default. To override it, set this GitHub Actions **variable** in a Pages repository:

| Name                        | Value                                                         |
| --------------------------- | ------------------------------------------------------------- |
| `VITE_INSTAGRAM_WORKER_URL` | `https://eco-instagram-automation.simoouahbi-483.workers.dev` |

This is a public service URL, not a credential. Rebuild/deploy Pages after changing it. The local dashboard path is:

```text
https://<account>.github.io/instagram-automation.html
```

## 4. Connect and use the dashboard

1. Select **Log in with Instagram** in Meta's official dialog and approve the requested permissions/assets. Unified Login requires the client to have a business portfolio and share the Instagram professional account with the app.
2. Select JPEG/PNG/WebP photos or MP4/MOV videos in the Media library, or paste public HTTPS URLs. PNG/WebP are converted to JPEG. Save settings to keep your media list.
3. Generate a caption preview, review/edit the caption, then confirm **Publish reviewed post now** for a one-time post.
4. Configure up to 10 post slots. Give each a distinct time (hours, minutes `00`–`59`, and AM/PM). Choose a date to publish that post once, or leave the date blank to repeat daily. Assign a photo or Reel, add per-post title/description/hashtags/caption and photo alt text, or leave the photo unassigned for daily FLUX generation. Save the studio settings. To publish automatically, separately enable **Automatically publish at the scheduled times**. Each slot is attempted no more than once on its scheduled date.
5. To review promotion after a post publishes, opt in to its boost reminder. The dashboard links to Meta Business Suite; it does not create or pay for an ad.

AI caption generation receives the prompt and URL only; it does not inspect the image itself. A preview is never published. Automatic publishing remains off until explicitly enabled in the dashboard.
