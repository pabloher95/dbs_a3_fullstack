"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Album, SavedAlbum } from "@/lib/types";

interface AlbumCardProps {
  album: Album | SavedAlbum;
  onSave?: (album: Album) => void;
  onRate?: (id: string, rating: number) => void;
  onToggleListened?: (id: string, listened: boolean) => void;
  onDelete?: (id: string) => void;
  isSaved?: boolean;
  showActions?: boolean;
}

export default function AlbumCard({
  album,
  onSave,
  onRate,
  onToggleListened,
  onDelete,
  isSaved,
  showActions = false,
}: AlbumCardProps) {
  const [imgError, setImgError] = useState(false);
  const [saving, setSaving] = useState(false);
  const saved = album as SavedAlbum;
  const detailHref = saved.id
    ? `/album/${saved.id}`
    : `/album/mb/${album.musicbrainz_id}`;

  const handleSave = async () => {
    if (!onSave || isSaved) return;
    setSaving(true);
    await onSave(album);
    setSaving(false);
  };

  return (
    <div className="rounded-lg bg-zinc-800 border border-zinc-700 overflow-hidden hover:border-zinc-600 transition-colors">
      <LinkWrapper href={detailHref}>
        <div className="relative aspect-square bg-zinc-900">
          {album.cover_art_url && !imgError ? (
            <Image
              src={album.cover_art_url}
              alt={album.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, 25vw"
              onError={() => setImgError(true)}
              unoptimized
            />
          ) : (
            <div className="flex items-center justify-center h-full text-4xl text-zinc-600">
              💿
            </div>
          )}
          {showActions && saved.listened && (
            <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full">
              Listened
            </div>
          )}
        </div>
      </LinkWrapper>
      <div className="p-3">
        <LinkWrapper href={detailHref}>
          <h3 className="font-semibold text-sm truncate hover:text-amber-400 transition-colors" title={album.title}>
            {album.title}
          </h3>
        </LinkWrapper>
        <p className="text-xs text-zinc-400 truncate">{album.artist}</p>
        {album.release_date && (
          <p className="text-xs text-zinc-500 mt-1">
            {album.release_date.slice(0, 4)}
          </p>
        )}
        {album.tags && album.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {album.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] bg-zinc-700 text-zinc-300 px-1.5 py-0.5 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Save button for search results */}
        {onSave && (
          <button
            onClick={handleSave}
            disabled={isSaved || saving}
            className={`mt-3 w-full py-1.5 text-xs font-medium rounded transition-colors ${
              isSaved
                ? "bg-zinc-700 text-zinc-500 cursor-not-allowed"
                : "bg-amber-500 text-zinc-900 hover:bg-amber-400"
            }`}
          >
            {saving ? "Saving..." : isSaved ? "In Collection" : "Save to Collection"}
          </button>
        )}

        {/* Actions for collection view */}
        {showActions && (
          <div className="mt-3 space-y-2">
            {/* Rating */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <button
                  key={n}
                  onClick={() => onRate?.(saved.id, n)}
                  className={`w-5 h-5 text-[10px] rounded transition-colors ${
                    saved.rating && n <= saved.rating
                      ? "bg-amber-500 text-zinc-900"
                      : "bg-zinc-700 text-zinc-400 hover:bg-zinc-600"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onToggleListened?.(saved.id, !saved.listened)}
                className={`flex-1 py-1 text-xs rounded transition-colors ${
                  saved.listened
                    ? "bg-green-700 text-green-100"
                    : "bg-zinc-700 text-zinc-300 hover:bg-zinc-600"
                }`}
              >
                {saved.listened ? "Listened" : "Mark Listened"}
              </button>
              <button
                onClick={() => onDelete?.(saved.id)}
                className="py-1 px-2 text-xs bg-red-900/50 text-red-300 rounded hover:bg-red-800/50 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LinkWrapper({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return <Link href={href}>{children}</Link>;
}
