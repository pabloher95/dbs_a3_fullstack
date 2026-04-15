"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface TrackInfo {
  position: number;
  title: string;
  length: number | null;
}

interface AlbumDetails {
  disambiguation: string | null;
  primary_type: string | null;
  tags: string[];
  tracks: TrackInfo[];
}

interface AlbumInfo {
  title: string;
  artist: string;
  artist_id: string;
  release_date: string;
  cover_art_url: string | null;
  listened?: boolean;
  rating?: number | null;
  created_at?: string;
}

interface AlbumDetailViewProps {
  album: AlbumInfo;
  details: AlbumDetails | null;
  backHref: string;
  backLabel: string;
  actions: React.ReactNode;
}

function formatDuration(ms: number | null): string {
  if (!ms) return "-:--";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function AlbumDetailView({
  album,
  details,
  backHref,
  backLabel,
  actions,
}: AlbumDetailViewProps) {
  const [imgError, setImgError] = useState(false);

  const totalMs =
    details?.tracks.reduce((sum, t) => sum + (t.length || 0), 0) ?? 0;
  const totalMinutes = Math.floor(totalMs / 60000);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href={backHref}
        className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        &larr; {backLabel}
      </Link>

      {/* Header */}
      <div className="mt-6 flex flex-col sm:flex-row gap-6">
        {/* Cover Art */}
        <div className="relative w-full sm:w-64 aspect-square shrink-0 rounded-lg overflow-hidden bg-zinc-900">
          {album.cover_art_url && !imgError ? (
            <Image
              src={album.cover_art_url}
              alt={album.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 256px"
              onError={() => setImgError(true)}
              unoptimized
            />
          ) : (
            <div className="flex items-center justify-center h-full text-6xl text-zinc-600">
              💿
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col justify-end gap-2 min-w-0">
          {details?.primary_type && (
            <span className="text-xs uppercase tracking-wider text-zinc-500">
              {details.primary_type}
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight break-words">
            {album.title}
          </h1>
          {details?.disambiguation && (
            <p className="text-sm text-zinc-500 italic">
              {details.disambiguation}
            </p>
          )}
          <Link
            href={`/completionist?artist=${album.artist_id}`}
            className="text-lg text-zinc-300 hover:text-amber-400 transition-colors w-fit"
          >
            {album.artist}
          </Link>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-400 mt-1">
            {album.release_date && <span>{album.release_date}</span>}
            {details && details.tracks.length > 0 && (
              <span>
                {details.tracks.length} track
                {details.tracks.length !== 1 && "s"}
              </span>
            )}
            {totalMinutes > 0 && <span>{totalMinutes} min</span>}
          </div>

          {/* Tags */}
          {details && details.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {details.tags.slice(0, 8).map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-full border border-zinc-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Status badges */}
          <div className="flex items-center gap-3 mt-3">
            {album.listened && (
              <span className="text-xs bg-green-600 text-white px-2.5 py-1 rounded-full">
                Listened
              </span>
            )}
            {album.rating && (
              <span className="text-xs bg-amber-500 text-zinc-900 px-2.5 py-1 rounded-full font-semibold">
                {album.rating}/10
              </span>
            )}
            {album.created_at && (
              <span className="text-xs text-zinc-600">
                Added {new Date(album.created_at).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-4">
        {actions}
      </div>

      {/* Track listing */}
      {details && details.tracks.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Tracklist</h2>
          <div className="rounded-lg border border-zinc-800 overflow-hidden">
            {details.tracks.map((track, i) => (
              <div
                key={track.position}
                className={`flex items-center gap-4 px-4 py-3 ${
                  i % 2 === 0 ? "bg-zinc-900/50" : "bg-zinc-900"
                }`}
              >
                <span className="text-sm text-zinc-500 w-8 text-right shrink-0">
                  {track.position}
                </span>
                <span className="text-sm flex-1 min-w-0 truncate">
                  {track.title}
                </span>
                <span className="text-sm text-zinc-500 shrink-0">
                  {formatDuration(track.length)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
