"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import type { SavedAlbum } from "@/lib/types";

export default function RoulettePage() {
  const [albums, setAlbums] = useState<SavedAlbum[]>([]);
  const [picked, setPicked] = useState<SavedAlbum | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    fetch("/api/albums")
      .then((res) => res.json())
      .then((data) => {
        setAlbums(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const unlistened = albums.filter((a) => !a.listened);

  const spin = () => {
    if (unlistened.length === 0) return;
    setSpinning(true);
    setImgError(false);
    setPicked(null);

    // Animate through random albums
    let count = 0;
    const interval = setInterval(() => {
      const random = unlistened[Math.floor(Math.random() * unlistened.length)];
      setPicked(random);
      count++;
      if (count > 15) {
        clearInterval(interval);
        setSpinning(false);
      }
    }, 100);
  };

  const markListened = async () => {
    if (!picked) return;
    await fetch(`/api/albums/${picked.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listened: true }),
    });
    setAlbums((prev) =>
      prev.map((a) => (a.id === picked.id ? { ...a, listened: true } : a))
    );
    setPicked(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-zinc-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 text-center">
      <h1 className="text-3xl font-bold mb-2">Album Roulette</h1>
      <p className="text-zinc-400 mb-8">
        Can&apos;t decide what to listen to? Let fate choose.
      </p>

      <div className="text-sm text-zinc-500 mb-6">
        {unlistened.length} unlistened album{unlistened.length !== 1 ? "s" : ""} in your collection
      </div>

      {/* Picked album display */}
      <div className="mb-8 min-h-[340px] flex items-center justify-center">
        {picked ? (
          <div
            className={`transition-all duration-300 ${
              spinning ? "scale-95 opacity-70" : "scale-100 opacity-100"
            }`}
          >
            <div className="relative w-64 h-64 mx-auto mb-4 rounded-lg overflow-hidden bg-zinc-800">
              {picked.cover_art_url && !imgError ? (
                <Image
                  src={picked.cover_art_url}
                  alt={picked.title}
                  fill
                  className="object-cover"
                  onError={() => setImgError(true)}
                  unoptimized
                />
              ) : (
                <div className="flex items-center justify-center h-full text-6xl text-zinc-600">
                  💿
                </div>
              )}
            </div>
            <h2 className="text-xl font-bold">{picked.title}</h2>
            <p className="text-zinc-400">{picked.artist}</p>
            {picked.release_date && (
              <p className="text-zinc-500 text-sm">{picked.release_date.slice(0, 4)}</p>
            )}
          </div>
        ) : (
          <div className="text-6xl text-zinc-700">🎲</div>
        )}
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={spin}
          disabled={spinning || unlistened.length === 0}
          className="rounded-lg bg-amber-500 px-8 py-3 text-lg font-semibold text-zinc-900 hover:bg-amber-400 disabled:opacity-50 transition-colors"
        >
          {spinning ? "Spinning..." : "Pick for Me!"}
        </button>
        {picked && !spinning && (
          <button
            onClick={markListened}
            className="rounded-lg bg-green-600 px-8 py-3 text-lg font-semibold text-white hover:bg-green-500 transition-colors"
          >
            Mark as Listened
          </button>
        )}
      </div>

      {unlistened.length === 0 && (
        <p className="text-zinc-500 mt-6">
          You&apos;ve listened to everything! Add more albums to your collection.
        </p>
      )}
    </div>
  );
}
