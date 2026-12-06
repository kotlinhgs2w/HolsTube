"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  type User,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowLeft, Mail, ShieldCheck, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { auth, db, firebaseConfigured } from "@/lib/firebase/client";

const AUTH_TIMEOUT_MS = 15000;
function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      window.setTimeout(() => reject(new Error(label)), AUTH_TIMEOUT_MS),
    ),
  ]);
}

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [stage, setStage] = useState("");

  async function finish(user: User) {
    if (!db) return;
    const profile = Promise.all([
      setDoc(doc(db, "users", user.uid), {
        displayName: user.displayName || name.trim() || "HolsTube creator",
        photoURL: user.photoURL || null,
        createdAt: serverTimestamp(),
        settings: { theme: "system", autoplay: true },
      }, { merge: true }),
      setDoc(doc(db, "channels", user.uid), {
        ownerId: user.uid,
        name: user.displayName || name.trim() || "My channel",
        description: "",
        avatarURL: user.photoURL || null,
        bannerURL: null,
        subscriberCount: 0,
        visibility: "public",
        createdAt: serverTimestamp(),
      }, { merge: true }),
    ]);
    // Authentication must not be held hostage by a slow profile write.
    await Promise.race([
      profile.catch((reason) => {
        console.warn("HolsTube profile sync failed:", reason);
      }),
      new Promise<void>((resolve) => window.setTimeout(resolve, 3500)),
    ]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    setStage("Connecting to HolsTube…");
    try {
      if (!auth || !db) {
        throw new Error("HolsTube is not connected to Firebase yet. Please try again later.");
      }
      if (mode === "register") {
        setStage("Creating your account…");
        const credential = await withTimeout(
          createUserWithEmailAndPassword(auth, email.trim(), password),
          "The connection is taking too long. Check your internet and try again.",
        );
        if (name.trim()) {
          await updateProfile(credential.user, { displayName: name.trim() }).catch(console.warn);
        }
        setStage("Setting up your HolsTube profile…");
        await finish(credential.user);
        sendEmailVerification(credential.user).catch((reason) =>
          console.warn("Verification email could not be sent:", reason),
        );
        location.replace("/");
        return;
      }

      setStage("Signing in…");
      const credential = await withTimeout(
        signInWithEmailAndPassword(auth, email.trim(), password),
        "The connection is taking too long. Check your internet and try again.",
      );
      setStage("Connecting your HolsTube profile…");
      await finish(credential.user);
      location.replace("/");
      return;
    } catch (reason) {
      const code = (reason as { code?: string })?.code || "";
      const messages: Record<string, string> = {
        "auth/invalid-credential": "Email or password is incorrect.",
        "auth/user-not-found": "No account found with this email.",
        "auth/wrong-password": "Email or password is incorrect.",
        "auth/too-many-requests": "Too many attempts. Please wait a little and try again.",
        "auth/network-request-failed": "Network error. Check your internet connection.",
        "auth/popup-closed-by-user": "Google sign-in was cancelled.",
        "auth/popup-blocked": "The sign-in window was blocked. Allow pop-ups and try again.",
        "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase Authentication.",
        "auth/unauthorized-domain": "This app domain is not authorized in Firebase Authentication.",
        "auth/email-already-in-use": "An account with this email already exists.",
        "auth/weak-password": "Choose a stronger password with at least 6 characters.",
        "auth/invalid-email": "Enter a valid email address.",
      };
      setError(messages[code] || (reason instanceof Error ? reason.message : "Could not connect to HolsTube."));
    } finally {
      setBusy(false);
      setStage("");
    }
  }

  async function resetPassword() {
    setError("");
    setNotice("");
    if (!auth || !email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    setBusy(true);
    setStage("Sending password reset email…");
    try {
      await withTimeout(
        sendPasswordResetEmail(auth, email.trim()),
        "The request timed out. Check your connection and try again.",
      );
      setNotice("Password reset email sent. Check your inbox.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send reset email.");
    } finally {
      setBusy(false);
      setStage("");
    }
  }

  async function google() {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    setStage("Connecting to Google…");
    try {
      if (!auth || !db) throw new Error("HolsTube is not connected to Firebase yet.");
      const credential = await withTimeout(
        signInWithPopup(auth, new GoogleAuthProvider()),
        "Google sign-in took too long. Try email sign-in or check your connection.",
      );
      setStage("Connecting your HolsTube profile…");
      await finish(credential.user);
      location.replace("/");
      return;
    } catch (reason) {
      const code = (reason as { code?: string })?.code || "";
      const messages: Record<string, string> = {
        "auth/popup-closed-by-user": "Google sign-in was cancelled.",
        "auth/popup-blocked": "The sign-in window was blocked. Allow pop-ups and try again.",
        "auth/unauthorized-domain": "Add this app domain to Firebase Authentication → Settings → Authorized domains.",
        "auth/operation-not-allowed": "Enable Google sign-in in Firebase Authentication → Sign-in method.",
        "auth/network-request-failed": "Network error. Check your internet connection.",
      };
      setError(messages[code] || (reason instanceof Error ? reason.message : "Google sign-in failed."));
    } finally {
      setBusy(false);
      setStage("");
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
      <section className="glass" style={{ width: "min(440px,100%)", padding: 30, borderRadius: 26 }}>
        <Link href="/" style={{ display: "inline-flex", gap: 8, alignItems: "center", color: "var(--muted)", textDecoration: "none", fontSize: 13 }}>
          <ArrowLeft size={16} /> Back to HolsTube
        </Link>
        <div style={{ textAlign: "center", padding: "24px 0 18px" }}>
          <img src="/branding/holstube-mark.svg" width="70" alt="HolsTube" />
          <h1 style={{ margin: "12px 0 5px" }}>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p style={{ margin: 0, color: "var(--muted)" }}>Your place for videos and creators.</p>
        </div>
        {!firebaseConfigured && (
          <p style={{ padding: 12, borderRadius: 12, background: "rgba(245,158,11,.12)", color: "#fbbf24", fontSize: 13 }}>
            Firebase setup is required before sign-in can work. Ask the app administrator to finish the connection.
          </p>
        )}
        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          {mode === "register" && (
            <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your display name" style={field} />
          )}
          <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" style={field} />
          <input required minLength={6} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" style={field} />
          {error && <p role="alert" style={{ color: "#f87171", fontSize: 13 }}>{error}</p>}
          {notice && <p role="status" style={{ color: "#86efac", fontSize: 13 }}>{notice}</p>}
          {busy && (
            <p role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "var(--muted)", fontSize: 13 }}>
              <LoaderCircle size={16} className="spin" /> {stage || "Connecting to HolsTube…"}
            </p>
          )}
          {mode === "login" && (
            <button type="button" disabled={busy} onClick={resetPassword} style={{ border: 0, background: "none", color: "var(--accent)", textAlign: "right" }}>
              Forgot password?
            </button>
          )}
          <button disabled={busy || !firebaseConfigured} className="pill-btn primary" style={{ padding: 13 }}>
            {busy ? "Connecting…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
        <button disabled={busy || !firebaseConfigured} className="pill-btn" style={{ width: "100%", marginTop: 12, padding: 12 }} onClick={google}>
          <Mail size={16} /> Continue with Google
        </button>
        <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, marginTop: 20 }}>
          {mode === "login" ? "New to HolsTube?" : "Already have an account?"}{" "}
          <button disabled={busy} onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setNotice(""); }} style={{ border: 0, background: "none", color: "var(--accent)", fontWeight: 700 }}>
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>
        <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "var(--muted)", fontSize: 11 }}>
          <ShieldCheck size={13} /> Secure authentication powered by Firebase
        </p>
      </section>
    </main>
  );
}

const field: React.CSSProperties = {
  width: "100%",
  padding: 13,
  borderRadius: 12,
  border: "1px solid var(--line)",
  background: "var(--surface)",
  color: "var(--text)",
  outline: "none",
};
