"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import Link from "next/link";
import { useHolsAuth } from "@/app/providers";
import { db } from "@/lib/firebase/client";

type Playlist = {
  id: string;
  title: string;
  description?: string;
  videoIds?: string[];
  createdAt?: { toMillis?: () => number };
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  minWidth: 0,
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid var(--line)",
  background: "var(--surface)",
  color: "var(--text)",
};

export default function PlaylistsPage() {
  const { user, loading } = useHolsAuth();
  const [items, setItems] = useState<Playlist[]>([]);
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!db || !user) {
      setItems([]);
      return;
    }
    return onSnapshot(
      query(collection(db, "playlists"), where("ownerId", "==", user.uid)),
      (snapshot) => {
        const playlists = snapshot.docs.map((entry) => ({
          id: entry.id,
          ...(entry.data() as Omit<Playlist, "id">),
        }));
        playlists.sort(
          (a, b) =>
            (b.createdAt?.toMillis?.() ?? 0) -
            (a.createdAt?.toMillis?.() ?? 0),
        );
        setItems(playlists);
      },
      (reason) => setError(reason.message),
    );
  }, [user?.uid]);

  async function createPlaylist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || !user || !db || busy) return;
    if (cleanTitle.length > 80) {
      setError("Playlist names must be 80 characters or fewer.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await addDoc(collection(db, "playlists"), {
        ownerId: user.uid,
        title: cleanTitle,
        description: "",
        videoIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create playlist.");
    } finally {
      setBusy(false);
    }
  }

  async function saveTitle(id: string) {
    const cleanTitle = editTitle.trim();
    if (!db || !cleanTitle || cleanTitle.length > 80) return;
    setBusy(true);
    setError("");
    try {
      await updateDoc(doc(db, "playlists", id), {
        title: cleanTitle,
        updatedAt: serverTimestamp(),
      });
      setEditing(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not rename playlist.");
    } finally {
      setBusy(false);
    }
  }

  async function removePlaylist(id: string) {
    if (!db || busy || !window.confirm("Delete this playlist?")) return;
    setBusy(true);
    setError("");
    try {
      await deleteDoc(doc(db, "playlists", id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete playlist.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell" style={{ paddingTop: 30, maxWidth: 900 }}>
      <h1>Playlists</h1>
      {loading ? (
        <p style={{ color: "var(--muted)" }}>Loading your account…</p>
      ) : !user ? (
        <section className="glass" style={{ padding: 22, borderRadius: 16 }}>
          <p>Sign in to create and manage your playlists.</p>
          <Link className="pill-btn primary" href="/auth">Sign in</Link>
        </section>
      ) : (
        <>
          <form
            onSubmit={createPlaylist}
            className="glass"
            style={{ display: "flex", gap: 10, flexWrap: "wrap", padding: 16, borderRadius: 16, margin: "18px 0" }}
          >
            <input
              aria-label="New playlist name"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Give your playlist a name"
              maxLength={80}
              style={{ ...inputStyle, flex: "1 1 220px" }}
            />
            <button className="pill-btn primary" disabled={busy || !title.trim()} type="submit">
              {busy ? "Please wait…" : "Create playlist"}
            </button>
          </form>

          {error && <p role="alert" style={{ color: "#f87171" }}>{error}</p>}

          {items.length === 0 ? (
            <p className="glass" style={{ padding: 22, borderRadius: 16 }}>
              You have no playlists yet. Create one above to start organizing videos.
            </p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 12 }}>
              {items.map((playlist) => (
                <article key={playlist.id} className="glass" style={{ padding: 18, borderRadius: 16, minWidth: 0 }}>
                  {editing === playlist.id ? (
                    <div style={{ display: "grid", gap: 10 }}>
                      <input
                        aria-label="Playlist name"
                        value={editTitle}
                        maxLength={80}
                        onChange={(event) => setEditTitle(event.target.value)}
                        style={inputStyle}
                        autoFocus
                      />
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button className="pill-btn primary" disabled={busy || !editTitle.trim()} onClick={() => saveTitle(playlist.id)}>Save</button>
                        <button className="pill-btn" onClick={() => setEditing(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h2 style={{ fontSize: 18, margin: "0 0 8px", overflowWrap: "anywhere" }}>{playlist.title || "Untitled playlist"}</h2>
                      <p style={{ color: "var(--muted)", margin: "0 0 16px" }}>
                        {(playlist.videoIds ?? []).length} videos
                      </p>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button className="pill-btn" onClick={() => { setEditing(playlist.id); setEditTitle(playlist.title); }}>Rename</button>
                        <button className="pill-btn" disabled={busy} onClick={() => removePlaylist(playlist.id)}>Delete</button>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
