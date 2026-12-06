# HolsTube

HolsTube is a purple Liquid Glass video-platform project built with Next.js, TypeScript, Firebase and Capacitor.

## Current foundation

- Next.js App Router + TypeScript + Tailwind CSS
- Dark / light / system appearance foundation
- Original vector brand mark in `public/branding/holstube-mark.svg`
- Firebase client configuration placeholder
- Firestore and Storage security-rule starting points
- Capacitor app identity: `com.holstube.app`
- GitHub Actions Android build workflow

## Requirements

- Node.js 20+
- npm
- A Firebase project for authentication, Firestore and Storage
- Android SDK / Java 17 for local APK builds

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Fill in the Firebase Web App values from Firebase Console.
3. Install dependencies: `npm install`.
4. Start development: `npm run dev`.
5. Open http://localhost:3000.

## Firebase setup

Enable Email/Password and Google providers in Firebase Authentication. Create a Cloud Firestore database and a Storage bucket. Deploy `firestore.rules`, `storage.rules` and `firestore.indexes.json` using the Firebase CLI after reviewing them for your project.

## Android

Capacitor is configured with app ID `com.holstube.app`. This repository intentionally keeps Next.js hosted because App Router server features cannot be packaged as static files without architectural changes. Set `HOLSTUBE_SERVER_URL` to the HTTPS deployment URL for the Android WebView, then run `npx cap add android`, `npx cap sync android`, and build with Gradle or Android Studio.

The Android workflow builds a debug APK artifact. A distributable signed release requires your own signing key stored as GitHub Actions secrets.

## Security

Never commit Firebase Admin service-account JSON, private keys, signing keystores, or passwords. Client Firebase config is not a substitute for Security Rules. Sensitive counters and moderation actions must be implemented in trusted server code before production.

## Status

This is the initial project foundation, not a finished production video-hosting service. Upload processing, transcoding/HLS, abuse prevention, push delivery, and production moderation require additional backend work and deployment configuration.


## Implemented routes

- `/` — public video catalog, search, category chips, responsive layout and theme toggle.
- `/auth` — email/password registration and sign-in, Google popup, email verification and password reset.
- `/upload` — resumable MP4/WebM upload to Firebase Storage with progress and public/unlisted/private visibility.
- `/watch/[id]` — HTML5 playback, live comments, reactions and share action.
- `/channel/[id]` — public channel profile, published videos and subscribe/unsubscribe.
- `/shorts` — vertical video browsing view.
- `/subscriptions`, `/history`, `/liked`, `/playlists`, `/notifications`, `/settings`.

## Required GitHub Actions secrets

Set these in **Settings → Secrets and variables → Actions**:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `HOLSTUBE_SERVER_URL` — HTTPS URL of the deployed Next.js app for the Android WebView.

The Android workflow produces a debug APK artifact. A production app needs a signed release keystore, release signing secrets, and a deployed HTTPS backend. Firebase client keys are public app configuration; protect data with the deployed Rules, App Check and trusted server-side operations.

## Current implementation limits

This repository is an actively developed foundation, not yet a production-scale YouTube replacement. Video transcoding/HLS, server-verified view counting, comment replies and comment reactions, push notifications, channel editing UI, full playlist management, moderation/report workflows, robust upload cancellation/resume UI, and production abuse prevention still require implementation. Client-side view counts are intentionally not writable under Firestore Rules.


## Trusted server operations

- `POST /api/views` verifies a Firebase ID token with Firebase Admin and increments a video's view count transactionally at most once per signed-in user/video pair.
- `GET /api/health` reports basic application and client Firebase configuration status.
- The Admin API requires `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` in the hosting environment. Keep the private key server-only.

## Deploy Firebase configuration

Install the Firebase CLI, authenticate with an account that owns the Firebase project, select your project, then deploy the rules and indexes:

```bash
firebase use --add
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Before public launch, enable Firebase App Check, configure authorized domains and Google OAuth, set strict Storage quotas, and review the security rules against the final data model.
