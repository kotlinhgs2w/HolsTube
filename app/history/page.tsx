"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, deleteDoc, doc, onSnapshot, query, where } from "firebase/firestore";
import { useHolsAuth } from "@/app/providers";
import { db } from "@/lib/firebase/client";

type HistoryItem = {
  id: string;
  videoId: string;
  title?: string;
  channelName?: string;
  watchedAt?: { toMillis?: () => number };
};

export default function HistoryPage() {
  const { user, loading } = useHolsAuth();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [localItems, setLocalItems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setLocalItems(JSON.parse(localStorage.getItem("holstube-history") || "[]"));
    } catch {
      setLocalItems([]);
    }
  }, []);

  useEffect(() => {
    if (!db || !user) {
      setItems([]);
      return;
    }
    return onSnapshot(
      query(collection(db, "watchHistory"), where("userId", "==", user.uid)),
      (snapshot) => {
        const rows = snapshot.docs.map((entry) => ({
          id: entry.id,
          ...(entry.data() as Omit<HistoryItem, "id">),
        }));
        rows.sort((a, b) =>
          (b.watchedAt?.toMillis?.() ?? 0) - (a.watchedAt?.toMillis?.() ?? 0),
        );
        setItems(rows);
      },
      (reason) => setError(reason.message),
    );
  }, [user?.uid]);

  async function clearHistory() {
    setBusy(true);
    setError("");
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("holstube-history");
        setLocalItems([]);
      }
      if (db && user) {
        const firestore = db;
        await Promise.all(items.map((item) => deleteDoc(doc(firestore, "watchHistory", item.id))));
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not clear history.");
    } finally {
      setBusy(false);
    }
  }

  const visibleItems: HistoryItem[] = user ? items : localItems.map((videoId) => ({ id: videoId, videoId }));

  return (
    <main className="shell" style={{ paddingTop: 30, maxWidth: 900 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <h1>Watch history</h1>
        {visibleItems.length > 0 && (
          <button className="pill-btn" disabled={busy} onClick={clearHistory}>
            {busy ? "Clearing…" : "Clear history"}
          </button>
        )}
      </div>
      {error && <p role="alert" style={{ color: "#f87171" }}>{error}</p>}
      {loading ? (
        <p style={{ color: "var(--muted)" }}>Loading…</p>
      ) : visibleItems.length ? (
        <div style={{ display: "grid", gap: 10 }}>
          {visibleItems.map((item) => (
            <Link
              key={item.id}
              href={"/watch/" + item.videoId}
              className="glass"
              style={{ display: "block", padding: 16, borderRadius: 14, color: "var(--text)", textDecoration: "none" }}
            >
              <strong>{item.title || "Video"}</strong>
              {item.channelName && <p style={{ margin: "5px 0 0", color: "var(--muted)" }}>{item.channelName}</p>}
            </Link>
          ))}
        </div>
      ) : (
        <p className="glass" style={{ padding: 24, borderRadius: 18 }}>
          Your watched videos will appear here. Sign in to sync history across devices.
        </p>
      )}
    </main>
  );
}
