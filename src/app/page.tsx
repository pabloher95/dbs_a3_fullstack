"use client";

import { SignInButton, SignUpButton, useAuth } from "@clerk/nextjs";
import Link from "next/link";

export default function Home() {
  const { isSignedIn } = useAuth();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold tracking-tight mb-4">
          <span className="text-amber-400">Album</span> Vault
        </h1>
        <p className="text-xl text-zinc-400 mb-8">
          Discover, collect, and explore music albums. Track your listening
          journey, complete artist discographies, and uncover your music taste.
        </p>

        {!isSignedIn ? (
          <div className="flex gap-4 justify-center">
            <SignInButton mode="modal">
              <button className="rounded-lg bg-amber-500 px-6 py-3 text-lg font-semibold text-zinc-900 hover:bg-amber-400 transition-colors">
                Sign In
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="rounded-lg border border-zinc-700 px-6 py-3 text-lg font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors">
                Sign Up
              </button>
            </SignUpButton>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
            <Link
              href="/search"
              className="rounded-lg bg-zinc-800 border border-zinc-700 p-6 hover:border-amber-500/50 transition-colors"
            >
              <div className="text-2xl mb-2">🔍</div>
              <div className="font-semibold">Search</div>
              <div className="text-sm text-zinc-400">Find albums</div>
            </Link>
            <Link
              href="/collection"
              className="rounded-lg bg-zinc-800 border border-zinc-700 p-6 hover:border-amber-500/50 transition-colors"
            >
              <div className="text-2xl mb-2">📀</div>
              <div className="font-semibold">Collection</div>
              <div className="text-sm text-zinc-400">Your saved albums</div>
            </Link>
            <Link
              href="/stats"
              className="rounded-lg bg-zinc-800 border border-zinc-700 p-6 hover:border-amber-500/50 transition-colors"
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="font-semibold">Stats</div>
              <div className="text-sm text-zinc-400">Collection insights</div>
            </Link>
            <Link
              href="/roulette"
              className="rounded-lg bg-zinc-800 border border-zinc-700 p-6 hover:border-amber-500/50 transition-colors"
            >
              <div className="text-2xl mb-2">🎲</div>
              <div className="font-semibold">Roulette</div>
              <div className="text-sm text-zinc-400">Random pick</div>
            </Link>
            <Link
              href="/completionist"
              className="rounded-lg bg-zinc-800 border border-zinc-700 p-6 hover:border-amber-500/50 transition-colors"
            >
              <div className="text-2xl mb-2">🏆</div>
              <div className="font-semibold">Completionist</div>
              <div className="text-sm text-zinc-400">Discography tracker</div>
            </Link>
            <Link
              href="/rankings"
              className="rounded-lg bg-zinc-800 border border-zinc-700 p-6 hover:border-amber-500/50 transition-colors"
            >
              <div className="text-2xl mb-2">⭐</div>
              <div className="font-semibold">Rankings</div>
              <div className="text-sm text-zinc-400">Rate & rank</div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
