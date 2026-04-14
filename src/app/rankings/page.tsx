"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import type { SavedAlbum } from "@/lib/types";

export default function RankingsPage() {
  const [albums, setAlbums] = useState<SavedAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/albums")
      .then((res) => res.json())
      .then((data) => {
        setAlbums(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const rated = albums
    .filter((a) => a.rating !== null)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0));

  const unrated = albums.filter((a) => a.rating === null);

  // Rating distribution
  const distribution = Array.from({ length: 10 }, (_, i) => ({
    rating: i + 1,
    count: rated.filter((a) => a.rating === i + 1).length,
  }));
  const maxCount = Math.max(...distribution.map((d) => d.count), 1);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (albums.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-zinc-500">Save and rate some albums to see your rankings!</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Rate & Rank</h1>

      {/* Rating distribution */}
      {rated.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Rating Distribution</h2>
          <div className="flex items-end gap-2 h-40 bg-zinc-800 rounded-lg p-4 border border-zinc-700">
            {distribution.map((d) => (
              <div key={d.rating} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-xs text-zinc-400">{d.count || ""}</span>
                <div
                  className="w-full bg-amber-500 rounded-t transition-all duration-500 min-h-[2px]"
                  style={{ height: `${(d.count / maxCount) * 100}%` }}
                />
                <span className="text-xs text-zinc-500">{d.rating}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top rated */}
      {rated.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Your Top Albums</h2>
          <div className="space-y-2">
            {rated.map((album, index) => (
              <div
                key={album.id}
                className="flex items-center gap-4 rounded-lg bg-zinc-800 border border-zinc-700 p-3"
              >
                <span
                  className={`text-lg font-bold w-8 text-center ${
                    index === 0
                      ? "text-amber-400"
                      : index === 1
                      ? "text-zinc-300"
                      : index === 2
                      ? "text-amber-600"
                      : "text-zinc-500"
                  }`}
                >
                  #{index + 1}
                </span>
                <div className="relative w-12 h-12 rounded overflow-hidden bg-zinc-900 shrink-0">
                  {album.cover_art_url && !imgErrors.has(album.id) ? (
                    <Image
                      src={album.cover_art_url}
                      alt={album.title}
                      fill
                      className="object-cover"
                      sizes="48px"
                      onError={() =>
                        setImgErrors((prev) => new Set(prev).add(album.id))
                      }
                      unoptimized
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-lg">💿</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{album.title}</div>
                  <div className="text-xs text-zinc-400 truncate">{album.artist}</div>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <button
                      key={n}
                      onClick={() => rateAlbum(album.id, n)}
                      className={`w-5 h-5 text-[10px] rounded transition-colors ${
                        album.rating && n <= album.rating
                          ? "bg-amber-500 text-zinc-900"
                          : "bg-zinc-700 text-zinc-400 hover:bg-zinc-600"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Unrated albums */}
      {unrated.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">
            Unrated ({unrated.length})
          </h2>
          <div className="space-y-2">
            {unrated.map((album) => (
              <div
                key={album.id}
                className="flex items-center gap-4 rounded-lg bg-zinc-800 border border-zinc-700 p-3"
              >
                <div className="relative w-12 h-12 rounded overflow-hidden bg-zinc-900 shrink-0">
                  {album.cover_art_url && !imgErrors.has(album.id) ? (
                    <Image
                      src={album.cover_art_url}
                      alt={album.title}
                      fill
                      className="object-cover"
                      sizes="48px"
                      onError={() =>
                        setImgErrors((prev) => new Set(prev).add(album.id))
                      }
                      unoptimized
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-lg">💿</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{album.title}</div>
                  <div className="text-xs text-zinc-400 truncate">{album.artist}</div>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <button
                      key={n}
                      onClick={() => rateAlbum(album.id, n)}
                      className="w-5 h-5 text-[10px] rounded bg-zinc-700 text-zinc-400 hover:bg-zinc-600 transition-colors"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
