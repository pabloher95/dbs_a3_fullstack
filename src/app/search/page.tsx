"use client";

import { useState } from "react";
import AlbumCard from "@/components/AlbumCard";
import type { Album } from "@/lib/types";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Album[]>([]);
  const [loading, setLoading] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/musicbrainz?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
    } catch {
      setResults([]);
    }
    setLoading(false);
  };

  const saveAlbum = async (album: Album) => {
    try {
      const res = await fetch("/api/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(album),
      });
      if (res.ok || res.status === 409) {
        setSavedIds((prev) => new Set(prev).add(album.musicbrainz_id));
      }
    } catch {
      // silently fail
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Search Albums</h1>

      <form onSubmit={search} className="flex gap-3 mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for an album or artist..."
          className="flex-1 rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition-colors"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-amber-500 px-6 py-3 font-semibold text-zinc-900 hover:bg-amber-400 disabled:opacity-50 transition-colors"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results.map((album) => (
            <AlbumCard
              key={album.musicbrainz_id}
              album={album}
              onSave={saveAlbum}
              isSaved={savedIds.has(album.musicbrainz_id)}
            />
          ))}
        </div>
      )}

      {!loading && results.length === 0 && query && (
        <p className="text-center text-zinc-500 mt-12">
          No results found. Try a different search term.
        </p>
      )}
    </div>
  );
}
