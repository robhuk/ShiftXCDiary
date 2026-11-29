# XC ShiftApp – Cloudflare Worker setup

This Worker provides server-side Google OAuth offline access for XC ShiftApp. It stores Google refresh tokens encrypted in Cloudflare KV, renews short-lived access tokens when needed, and writes archived shift records and the Customer Service Diary to the user's Google Drive. The active current-day shift and live operational log remain on the device and are never uploaded. The PWA keeps only an opaque revocable session token; it never receives or stores Google's refresh token or client secret.

## Before you start

- A Cloudflare account.
- Node.js installed on your computer.
- The Google OAuth **Web application** client already created for XC ShiftApp.
- The Google Drive API enabled in the same Google Cloud project.
- The OAuth Client ID and its **Client Secret**. The Client ID already supplied for the app is `412213969010-51kqg6d5m1vhhv2j9pricn6q86hc4qj0.apps.googleusercontent.com`.
- Your app's GitHub Pages URL. The configuration currently assumes `https://robhuk.github.io/xcstaffinfo/`. If your actual app URL is different, edit `APP_URL` in `wrangler.jsonc` before deployment.

Do not send the Client Secret or encryption key in chat, email, GitHub source, or the PWA. They must be added as Cloudflare Worker secrets.

## 1. Prepare the Worker

Open a terminal in this `cloudflare-worker` folder and run:

```bash
npm install
npx wrangler login
```

Wrangler will open a Cloudflare login page. Approve access to your Cloudflare account.

## 2. Preserve the existing private KV namespace

If you are updating the existing `xc-shiftapp-drive-backup` Worker, **do not create a new KV namespace**. Keep its existing `TOKENS` binding connected to the same namespace so saved Google refresh tokens and sessions remain available. If deploying a brand-new Worker only, create a namespace with `npx wrangler kv namespace create TOKENS`, then bind the returned ID as shown below.

For Wrangler deployments, the `kv_namespaces` section must contain the actual ID of your existing namespace, for example:

```jsonc
"kv_namespaces": [
  { "binding": "TOKENS", "id": "PASTE_YOUR_KV_NAMESPACE_ID_HERE" }
]
```

Keep the ID private to your Cloudflare project; it is not a password, but do not publish it unnecessarily.

## 3. Deploy once to obtain the Worker URL

Run:

```bash
npx wrangler deploy
```

Wrangler prints a URL similar to:

`https://xc-shiftapp-drive-backup.YOUR-ACCOUNT.workers.dev`

Copy that URL. The OAuth callback URL is the same address followed by `/auth/callback`.

## 4. Add the Google OAuth redirect URI

In Google Cloud Console, open **Google Auth Platform → Clients**, select your existing Web application client, and add this exact URI under **Authorized redirect URIs**:

`https://YOUR-WORKER-HOST.workers.dev/auth/callback`

Replace `YOUR-WORKER-HOST` with the actual Worker URL from step 3. Keep the Authorized JavaScript origin `https://robhuk.github.io` as it is. Save the OAuth client.

For initial testing, keep the app in Testing mode and add the Google account you will use under **Audience → Test users**. Important: Google expires authorisations and refresh tokens for External apps in Testing mode after seven days, even when this Worker can refresh hourly access tokens. For continuous long-term backup, set the OAuth app to **In production**. For personal use or a small group (under 100 users), Google says verification may not be mandatory; users can proceed through an unverified-app warning, and the 100-user cap remains. The app requests `drive.file`, a non-sensitive, per-file scope, so it is narrower than full Drive access. If you want to make this available to a wider staff audience, follow Google’s verification process. Publishing in Production removes the seven-day Testing-mode refresh-token expiry. See Google's [publishing status and token lifetime guidance](https://support.google.com/cloud/answer/15549945) and [Drive scope classifications](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).

## 5. Add the secrets to Cloudflare

From this `cloudflare-worker` folder, run each command. Wrangler prompts for the value; paste it into the terminal prompt (not into this guide or GitHub):

```bash
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put TOKEN_ENCRYPTION_KEY
```

For `GOOGLE_CLIENT_ID`, use the Client ID listed above.

For `GOOGLE_CLIENT_SECRET`, copy the secret from Google Cloud Console → Google Auth Platform → Clients → your Web application client. Never put this secret in the PWA.

For `TOKEN_ENCRYPTION_KEY`, generate a new 32-byte key in a terminal:

```bash
openssl rand -base64 32
```

Copy the generated output and paste it into the `TOKEN_ENCRYPTION_KEY` prompt. Keep a secure offline copy of this key. If it is lost, previously encrypted refresh tokens cannot be decrypted and users will need to connect Google Drive again.

## 6. Redeploy

Run:

```bash
npx wrangler deploy
```

The Worker should now be ready. Its Google callback is `/auth/callback`, and its app API is restricted to the configured `ALLOWED_ORIGIN`.

## 7. Connect XC ShiftApp

1. Deploy the updated XC ShiftApp PWA files from version 1.3.316 to your existing GitHub Pages repository. Keep the existing repository and app path.
2. Open the app and choose the small **Backup & restore** link at the bottom.
3. Under Google Drive backup, paste the Worker URL (without a trailing slash) into **Secure backup service URL**.
4. Select **Save service address**, then **Connect Google Drive**.
5. Sign in to the Google account you added as a test user and approve the requested Drive access.
6. Google returns you to XC ShiftApp. The app exchanges a short-lived one-time ticket for a revocable app session and starts the first backup.

The Worker creates dated archive snapshots in `XC ShiftApp Backups/YYYY/MM/XC-ShiftApp-Backup-YYYY-MM-DD.json`. Each upload carries the archived shift’s explicit original working date; the Worker rejects a missing, invalid or mismatched date and never substitutes the upload date. An automatic update for one archived date updates only that date’s file. Each cloud snapshot contains the archived-shift collection and Customer Service Diary, but an empty active-shift shell: the current live shift, trains and operational log are never uploaded. The current shift remains in the device working copy for offline use. Customer Service Diary updates are queued against the incident date. Offline archive changes remain queued by date and upload when the app is next open and online. Restore merges archived records and Customer Service Diary records without replacing the active current-day shift.

## Security and operational notes

- Requested Google scopes: `drive.file`, `openid`, and `email`. The app does not request broad access to the user's entire Drive.
- The Worker stores Google's refresh token encrypted with AES-GCM in the bound KV namespace. The encryption key and OAuth client secret are Cloudflare secrets.
- The PWA stores only an opaque 30-day session token in its own local storage. The token is sent to the Worker over HTTPS and can be revoked with **Disconnect**.
- The Worker refreshes expired Google access tokens server-side, so a user does not need to reconnect every hour.
- The Worker runs only when the app makes a request. It is not a permanent live connection and cannot upload an archive change while the device is offline or the app is closed. It resumes queued date-specific changes when the app is opened/online.
- Cloudflare KV is used for session and encrypted token storage. Keep the KV namespace and secrets attached to this Worker; do not delete them while the integration is in use.
- Disconnect revokes the Google refresh token and removes the current stored session. Local shift data is not deleted.
- The app retains its existing local working-storage key. Updating the PWA does not clear the current diary or archive. The retired IndexedDB local daily-backup database is removed; this does not delete the app’s normal local working copy. Previously downloaded JSON files in the phone Files / Downloads app are outside the PWA and must be deleted manually if desired.
