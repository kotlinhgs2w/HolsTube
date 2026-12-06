# HolsTube

HolsTube is a purple Liquid Glass video-platform project built with Next.js, TypeScript, Firebase, Supabase Storage and Capacitor.

## Free starter architecture

- **Vercel Hobby** hosts the Next.js website and API routes at a free HTTPS URL. The Android app opens this URL in its WebView.
- **Firebase Spark** handles email/Google sign-in and Firestore data (profiles, channels, comments, likes, playlists and watch history). Firebase Storage is not used.
- **Supabase Free** stores uploaded video files. The current app enforces a maximum of 50 MB per video; the free plan currently includes 1 GB storage and 5 GB cached egress.
- **GitHub Actions** builds a debug APK. No paid server or custom domain is required for initial testing.

Free services have quotas and limitations. Supabase Free projects may pause after a period of inactivity. Video playback consumes bandwidth, so this setup is for testing and a small hobby project, not a high-traffic public video platform.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Add the Firebase Web App values.
3. Add the Supabase project URL and anon key.
4. Install dependencies with `npm install`.
5. Start with `npm run dev`.

## One-time cloud setup

### 1. Firebase (Spark / free)

Create a Firebase project and keep it on the Spark plan. Enable Email/Password (and optionally Google) in Authentication, then create a Cloud Firestore database.

Deploy Firestore rules and indexes from this repository using Firebase CLI:

```bash
firebase use --add
firebase deploy --only firestore:rules,firestore:indexes
```

Firebase Storage is not required for this version. Do not enable paid billing just to upload videos; video files are stored in Supabase instead.

### 2. Supabase (Free)

Create a Supabase project on the Free plan. In **Project Settings → API**, copy:
- Project URL
- anon / publishable key
- service_role / secret key (server only)

Create a Storage bucket named **holstube-videos**, set it to **Public**, and set the file size limit to **50 MB**. The bucket is public for playback, but uploads are issued by the server only after it verifies a Firebase sign-in token. Never put the service-role key in a `NEXT_PUBLIC_*` variable or commit it.

The bucket can also be initialized using the SQL in `supabase/setup.sql`.

### 3. Vercel (free hosting)

Import this GitHub repository into Vercel and deploy it on the Hobby plan. Add these environment variables in the Vercel project settings:

Public build-time values:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Server-only values:
- `SUPABASE_URL` (same URL as the public Supabase URL)
- `SUPABASE_SERVICE_ROLE_KEY`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (service-account private key; preserve newlines or use escaped `\\n`)

Use the Vercel-provided `*.vercel.app` URL. No custom domain is needed. Redeploy after adding or changing environment variables.

For Firebase Admin, create a service account key in Firebase project settings and copy only the required values into Vercel's server-only environment variables. Never commit the JSON key file or send it in chat.

### 4. Android APK

Set the GitHub Actions repository secret `HOLSTUBE_SERVER_URL` to the Vercel HTTPS URL (for example, `https://your-project.vercel.app`). Then run the **Android APK** workflow from the Actions tab. Download the `holstube-debug-apk` artifact from the completed run and install it on your Android device.

The APK is a WebView client for the deployed website; it needs internet access and the deployed URL. A debug APK is suitable for personal testing. A signed release requires a signing key.

## Environment variables

See `.env.example`. Keep all server secrets private. The Firebase Web API configuration and Supabase anon key are public client settings; security depends on Firestore rules and the signed-upload endpoint. The Supabase service-role key and Firebase Admin private key must remain server-side.

## Current limits

- Supabase Free currently provides 1 GB object storage, 5 GB cached egress and a 50 MB maximum upload size. Quotas and plan terms can change.
- Free Supabase projects can pause after inactivity and may need to be resumed.
- Video transcoding, adaptive HLS, automatic thumbnails, moderation/reporting, push notifications and production-scale abuse prevention are not implemented yet.
- This project is an actively developed hobby app, not a production-scale YouTube replacement.
