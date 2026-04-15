"use client";

import { useState, useEffect, useCallback } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AlbumDetailView from "@/components/AlbumDetailView";
import type { Album } from "@/lib/types";

interface AlbumDetailsResponse {
  title: string;
  artist: string;
  artist_id: string;
  release_date: string;
  cover_art_url: string;
  disambiguation: string | null;
  primary_type: string | null;
  tags: string[];
  tracks: Array<{ position: number; title: string; length: number | null }>;
}

export default function MusicBrainzAlbumDetailPage({
  params,
}: {
  params: Promise<{ mbid: string }>;
}) {
  const { mbid } = use(params);
  const router = useRouter();
  const [data, setData] = useState<AlbumDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      const res = await fetch(`/api/album-details?mbid=${mbid}`);
      if (res.ok) {
        setData(await res.json());
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, [mbid]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const saveAlbum = async () => {
    if (!data || saving || saved) return;
    setSaving(true);
    try {
      const album: Album = {
        musicbrainz_id: mbid,
        title: data.title,
        artist: data.artist,
        artist_id: data.artist_id,
        release_date: data.release_date,
        track_count: data.tracks.length,
        cover_art_url: data.cover_art_url,
        tags: data.tags.slice(0, 5),
      };
      const res = await fetch("/api/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(album),
      });
      if (res.ok) {
        const savedAlbum = await res.json();
        setSaved(true);
        // Redirect to the saved album detail page
        router.push(`/album/${savedAlbum.id}`);
        return;
      }
      if (res.status === 409) {
        setSaved(true);
      }
    } catch {
      // ignore
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500">Loading album details...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="text-zinc-500">Album not found.</p>
        <Link
          href="/search"
          className="text-amber-400 hover:text-amber-300 text-sm"
        >
          Back to Search
        </Link>
      </div>
    );
  }

  const albumInfo = {
    title: data.title,
    artist: data.artist,
    artist_id: data.artist_id,
    release_date: data.release_date,
    cover_art_url: data.cover_art_url,
  };

  const details = {
    disambiguation: data.disambiguation,
    primary_type: data.primary_type,
    tags: data.tags,
    tracks: data.tracks,
  };

  return (
    <AlbumDetailView
      album={albumInfo}
      details={details}
      backHref="/search"
      backLabel="Back to Search"
      actions={
        <button
          onClick={saveAlbum}
          disabled={saving || saved}
          className={`px-6 py-3 text-sm rounded-md font-semibold transition-colors ${
            saved
              ? "bg-zinc-700 text-zinc-500 cursor-not-allowed"
              : "bg-amber-500 text-zinc-900 hover:bg-amber-400"
          }`}
        >
          {saving
            ? "Saving..."
            : saved
              ? "Already in Collection"
              : "Save to Collection"}
        </button>
      }
    />
  );
}
