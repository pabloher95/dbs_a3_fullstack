"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import type { SavedAlbum } from "@/lib/types";

interface ArtistProgress {
  artistId: string;
  artistName: string;
  savedCount: number;
  totalCount: number | null;
  discography: { musicbrainz_id: string; title: string; release_date: string; cover_art_url: string; owned: boolean }[];
  loading: boolean;
  expanded: boolean;
}

export default function CompletionistPage() {
  const [albums, setAlbums] = useState<SavedAlbum[]>([]);
  const [artists, setArtists] = useState<ArtistProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/albums")
      .then((res) => res.json())
      .then((raw) => {
        const data: SavedAlbum[] = Array.isArray(raw) ? raw : [];
        setAlbums(data);

        // Group by artist
        const artistMap: Record<string, { id: string; name: string; count: number }> = {};
        data.forEach((a: SavedAlbum) => {
          if (!artistMap[a.artist_id]) {
            artistMap[a.artist_id] = { id: a.artist_id, name: a.artist, count: 0 };
          }
          artistMap[a.artist_id].count++;
        });

        const sorted = Object.values(artistMap).sort((a, b) => b.count - a.count);
        setArtists(
          sorted.map((a) => ({
            artistId: a.id,
            artistName: a.name,
            savedCount: a.count,
            totalCount: null,
            discography: [],
            loading: false,
            expanded: false,
          }))
        );
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const loadDiscography = async (artistId: string) => {
    setArtists((prev) =>
      prev.map((a) => {
        if (a.artistId !== artistId) return a;
        if (a.expanded) return { ...a, expanded: false };
        return { ...a, loading: true, expanded: true };
      })
    );

    try {
      const res = await fetch(`/api/discography?artist_id=${artistId}`);
      const discography = await res.json();

      const savedIds = new Set(
        albums.filter((a) => a.artist_id === artistId).map((a) => a.musicbrainz_id)
      );

      setArtists((prev) =>
        prev.map((a) =>
          a.artistId === artistId
            ? {
                ...a,
                loading: false,
                totalCount: discography.length,
                discography: discography.map((d: { musicbrainz_id: string; title: string; release_date: string; cover_art_url: string }) => ({
                  ...d,
                  owned: savedIds.has(d.musicbrainz_id),
                })),
              }
            : a
        )
      );
    } catch {
      setArtists((prev) =>
        prev.map((a) =>
          a.artistId === artistId ? { ...a, loading: false } : a
        )
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (artists.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-zinc-500">Save some albums to track your discography completion!</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Discography Completionist</h1>
      <p className="text-zinc-400 mb-8">
        See how much of each artist&apos;s discography you&apos;ve collected.
      </p>

      <div className="space-y-3">
        {artists.map((artist) => {
          const pct =
            artist.totalCount !== null && artist.totalCount > 0
              ? Math.round((artist.savedCount / artist.totalCount) * 100)
              : null;

          return (
            <div key={artist.artistId} className="rounded-lg bg-zinc-800 border border-zinc-700 overflow-hidden">
              <button
                onClick={() => loadDiscography(artist.artistId)}
                className="w-full p-4 flex items-center gap-4 hover:bg-zinc-750 transition-colors text-left"
              >
                <div className="flex-1">
                  <div className="font-semibold">{artist.artistName}</div>
                  <div className="text-sm text-zinc-400">
                    {artist.savedCount} album{artist.savedCount !== 1 ? "s" : ""} saved
                    {pct !== null && ` · ${pct}% complete`}
                  </div>
                </div>
                {/* Progress bar */}
                <div className="w-32 bg-zinc-700 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      pct !== null && pct === 100
                        ? "bg-green-500"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${pct ?? 0}%` }}
                  />
                </div>
                <span className="text-zinc-400 text-sm w-12 text-right">
                  {pct !== null ? `${pct}%` : "—"}
                </span>
                <span className="text-zinc-500">{artist.expanded ? "▲" : "▼"}</span>
              </button>

              {artist.expanded && (
                <div className="border-t border-zinc-700 p-4">
                  {artist.loading ? (
                    <div className="text-zinc-500 text-sm">Loading discography...</div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {artist.discography.map((d) => (
                        <div
                          key={d.musicbrainz_id}
                          className={`rounded-lg overflow-hidden border ${
                            d.owned
                              ? "border-amber-500/50 opacity-100"
                              : "border-zinc-700 opacity-40"
                          }`}
                        >
                          <div className="relative aspect-square bg-zinc-900">
                            <ImageWithFallback src={d.cover_art_url} alt={d.title} />
                            {d.owned && (
                              <div className="absolute top-1 right-1 bg-amber-500 text-zinc-900 text-[8px] font-bold px-1 rounded">
                                OWNED
                              </div>
                            )}
                          </div>
                          <div className="p-1.5">
                            <div className="text-[10px] font-medium truncate">{d.title}</div>
                            <div className="text-[9px] text-zinc-500">{d.release_date?.slice(0, 4)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ImageWithFallback({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  if (!src || error) {
    return <div className="flex items-center justify-center h-full text-2xl text-zinc-700">💿</div>;
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      className="object-cover"
      sizes="100px"
      onError={() => setError(true)}
      unoptimized
    />
  );
}
