"use client";

import { useState, useEffect, useCallback } from "react";
import AlbumCard from "@/components/AlbumCard";
import type { SavedAlbum } from "@/lib/types";

export default function CollectionPage() {
  const [albums, setAlbums] = useState<SavedAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "listened" | "unlistened">("all");

  const fetchAlbums = useCallback(async () => {
    try {
      const res = await fetch("/api/albums");
      const data = await res.json();
      setAlbums(Array.isArray(data) ? data : []);
    } catch {
      setAlbums([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  const rateAlbum = async (id: string, rating: number) => {
    await fetch(`/api/albums/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating }),
    });
    setAlbums((prev) =>
      prev.map((a) => (a.id === id ? { ...a, rating } : a))
    );
  };

  const toggleListened = async (id: string, listened: boolean) => {
    await fetch(`/api/albums/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listened }),
    });
    setAlbums((prev) =>
      prev.map((a) => (a.id === id ? { ...a, listened } : a))
    );
  };

  const deleteAlbum = async (id: string) => {
    await fetch(`/api/albums/${id}`, { method: "DELETE" });
    setAlbums((prev) => prev.filter((a) => a.id !== id));
  };

  const filtered = albums.filter((a) => {
    if (filter === "listened") return a.listened;
    if (filter === "unlistened") return !a.listened;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500">Loading collection...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">My Collection</h1>
        <span className="text-zinc-500">{albums.length} albums</span>
      </div>

      <div className="flex gap-2 mb-6">
        {(["all", "listened", "unlistened"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? "bg-amber-500 text-zinc-900"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-zinc-500 mt-12">
          {albums.length === 0
            ? "No albums yet. Start by searching and saving some!"
            : "No albums match this filter."}
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              showActions
              onRate={rateAlbum}
              onToggleListened={toggleListened}
              onDelete={deleteAlbum}
            />
          ))}
        </div>
      )}
    </div>
  );
}
