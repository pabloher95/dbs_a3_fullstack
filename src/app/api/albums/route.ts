import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("saved_albums")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase GET error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // Check if already saved
  const { data: existing } = await supabase
    .from("saved_albums")
    .select("id")
    .eq("user_id", userId)
    .eq("musicbrainz_id", body.musicbrainz_id)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Album already in collection" }, { status: 409 });
  }

  const { data, error } = await supabase
    .from("saved_albums")
    .insert({
      user_id: userId,
      musicbrainz_id: body.musicbrainz_id,
      title: body.title,
      artist: body.artist,
      artist_id: body.artist_id,
      release_date: body.release_date,
      track_count: body.track_count || 0,
      cover_art_url: body.cover_art_url,
      tags: body.tags || [],
      rating: null,
      listened: false,
    })
    .select()
    .single();

  if (error) {
    console.error("Supabase POST error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
