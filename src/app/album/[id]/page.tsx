"use client";

import { useState, useEffect, useCallback } from "react";
import { use } from "react";
import Link from "next/link";
import AlbumDetailView from "@/components/AlbumDetailView";
import type { SavedAlbum } from "@/lib/types";

interface AlbumDetails {
  disambiguation: string | null;
  primary_type: string | null;
  tags: string[];
  tracks: Array<{ position: number; title: string; length: number | null }>;
}

export default function SavedAlbumDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [album, setAlbum] = useState<SavedAlbum | null>(null);
  const [details, setDetails] = useState<AlbumDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAlbum = useCallback(async () => {
    try {
      const res = await fetch(`/api/albums/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setAlbum(data);

      const detailRes = await fetch(
        `/api/album-details?mbid=${data.musicbrainz_id}`
      );
      if (detailRes.ok) {
        setDetails(await detailRes.json());
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchAlbum();
  }, [fetchAlbum]);

  const rateAlbum = async (rating: number) => {
    if (!album) return;
    await fetch(`/api/albums/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating }),
    });
    setAlbum((prev) => (prev ? { ...prev, rating } : prev));
  };

  const toggleListened = async () => {
    if (!album) return;
    const listened = !album.listened;
    await fetch(`/api/albums/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listened }),
    });
    setAlbum((prev) => (prev ? { ...prev, listened } : prev));
  };

  const deleteAlbum = async () => {
    if (!album) return;
    await fetch(`/api/albums/${id}`, { method: "DELETE" });
    window.location.href = "/collection";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500">Loading album...</div>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="text-zinc-500">Album not found.</p>
        <Link
          href="/collection"
          className="text-amber-400 hover:text-amber-300 text-sm"
        >
          Back to Collection
        </Link>
      </div>
    );
  }

  return (
    <AlbumDetailView
      album={album}
      details={details}
      backHref="/collection"
      backLabel="Back to Collection"
      actions={
        <>
          <div>
            <label className="text-sm text-zinc-400 block mb-2">Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <button
                  key={n}
                  onClick={() => rateAlbum(n)}
                  className={`w-8 h-8 text-sm rounded-md font-medium transition-colors ${
                    album.rating && n <= album.rating
                      ? "bg-amber-500 text-zinc-900"
                      : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={toggleListened}
              className={`px-4 py-2 text-sm rounded-md font-medium transition-colors ${
                album.listened
                  ? "bg-green-700 text-green-100"
                  : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
              }`}
            >
              {album.listened ? "Listened" : "Mark as Listened"}
            </button>
            <button
              onClick={deleteAlbum}
              className="px-4 py-2 text-sm bg-red-900/50 text-red-300 rounded-md hover:bg-red-800/50 transition-colors"
            >
              Remove from Collection
            </button>
          </div>
        </>
      }
    />
  );
}
