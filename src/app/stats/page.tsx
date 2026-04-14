"use client";

import { useState, useEffect } from "react";
import type { SavedAlbum } from "@/lib/types";

interface Stats {
  totalAlbums: number;
  listenedCount: number;
  averageRating: number;
  ratedCount: number;
  topArtists: { name: string; count: number }[];
  decadeBreakdown: { decade: string; count: number }[];
  topTags: { tag: string; count: number }[];
  diversityScore: number;
}

function computeStats(albums: SavedAlbum[]): Stats {
  const totalAlbums = albums.length;
  const listenedCount = albums.filter((a) => a.listened).length;

  const rated = albums.filter((a) => a.rating !== null);
  const averageRating =
    rated.length > 0
      ? rated.reduce((sum, a) => sum + (a.rating || 0), 0) / rated.length
      : 0;

  // Top artists
  const artistCounts: Record<string, number> = {};
  albums.forEach((a) => {
    artistCounts[a.artist] = (artistCounts[a.artist] || 0) + 1;
  });
  const topArtists = Object.entries(artistCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Decade breakdown
  const decadeCounts: Record<string, number> = {};
  albums.forEach((a) => {
    if (a.release_date) {
      const year = parseInt(a.release_date.slice(0, 4));
      if (!isNaN(year)) {
        const decade = `${Math.floor(year / 10) * 10}s`;
        decadeCounts[decade] = (decadeCounts[decade] || 0) + 1;
      }
    }
  });
  const decadeBreakdown = Object.entries(decadeCounts)
    .map(([decade, count]) => ({ decade, count }))
    .sort((a, b) => a.decade.localeCompare(b.decade));

  // Top tags
  const tagCounts: Record<string, number> = {};
  albums.forEach((a) => {
    (a.tags || []).forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  const topTags = Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Diversity score: based on unique artists / total albums * unique decades
  const uniqueArtists = Object.keys(artistCounts).length;
  const uniqueDecades = Object.keys(decadeCounts).length;
  const uniqueTags = Object.keys(tagCounts).length;
  const diversityScore =
    totalAlbums > 0
      ? Math.min(
          100,
          Math.round(
            ((uniqueArtists / totalAlbums) * 40 +
              Math.min(uniqueDecades / 5, 1) * 30 +
              Math.min(uniqueTags / 10, 1) * 30)
          )
        )
      : 0;

  return {
    totalAlbums,
    listenedCount,
    averageRating,
    ratedCount: rated.length,
    topArtists,
    decadeBreakdown,
    topTags,
    diversityScore,
  };
}

function Bar({ value, max, label, count }: { value: number; max: number; label: string; count: number }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-zinc-400 w-20 text-right shrink-0">{label}</span>
      <div className="flex-1 bg-zinc-800 rounded-full h-6 overflow-hidden">
        <div
          className="bg-amber-500 h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm text-zinc-400 w-8">{count}</span>
    </div>
  );
}

export default function StatsPage() {
  const [albums, setAlbums] = useState<SavedAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/albums")
      .then((res) => res.json())
      .then((data) => {
        setAlbums(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500">Loading stats...</div>
      </div>
    );
  }

  if (albums.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <p className="text-zinc-500">Save some albums first to see your stats!</p>
      </div>
    );
  }

  const stats = computeStats(albums);
  const maxArtistCount = Math.max(...stats.topArtists.map((a) => a.count), 1);
  const maxDecadeCount = Math.max(...stats.decadeBreakdown.map((d) => d.count), 1);
  const maxTagCount = Math.max(...stats.topTags.map((t) => t.count), 1);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Collection Stats</h1>

      {/* Overview cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="rounded-lg bg-zinc-800 border border-zinc-700 p-4 text-center">
          <div className="text-3xl font-bold text-amber-400">{stats.totalAlbums}</div>
          <div className="text-sm text-zinc-400">Total Albums</div>
        </div>
        <div className="rounded-lg bg-zinc-800 border border-zinc-700 p-4 text-center">
          <div className="text-3xl font-bold text-green-400">{stats.listenedCount}</div>
          <div className="text-sm text-zinc-400">Listened</div>
        </div>
        <div className="rounded-lg bg-zinc-800 border border-zinc-700 p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">
            {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : "—"}
          </div>
          <div className="text-sm text-zinc-400">Avg Rating ({stats.ratedCount})</div>
        </div>
        <div className="rounded-lg bg-zinc-800 border border-zinc-700 p-4 text-center">
          <div className="text-3xl font-bold text-purple-400">{stats.diversityScore}</div>
          <div className="text-sm text-zinc-400">Diversity Score</div>
        </div>
      </div>

      {/* Decade breakdown */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Decades</h2>
        <div className="space-y-2">
          {stats.decadeBreakdown.map((d) => (
            <Bar key={d.decade} value={d.count} max={maxDecadeCount} label={d.decade} count={d.count} />
          ))}
        </div>
      </section>

      {/* Top artists */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Top Artists</h2>
        <div className="space-y-2">
          {stats.topArtists.map((a) => (
            <Bar key={a.name} value={a.count} max={maxArtistCount} label={a.name} count={a.count} />
          ))}
        </div>
      </section>

      {/* Top tags */}
      {stats.topTags.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Top Genres/Tags</h2>
          <div className="space-y-2">
            {stats.topTags.map((t) => (
              <Bar key={t.tag} value={t.count} max={maxTagCount} label={t.tag} count={t.count} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
