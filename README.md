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
