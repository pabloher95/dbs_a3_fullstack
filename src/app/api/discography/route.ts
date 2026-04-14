import { NextRequest, NextResponse } from "next/server";

const MB_BASE = "https://musicbrainz.org/ws/2";
const USER_AGENT = "AlbumVault/1.0.0 (phernandezpedraz@uchicago.edu)";

export async function GET(request: NextRequest) {
  const artistId = request.nextUrl.searchParams.get("artist_id");
  if (!artistId) {
    return NextResponse.json({ error: "Missing artist_id" }, { status: 400 });
  }

  const res = await fetch(
    `${MB_BASE}/release-group?artist=${encodeURIComponent(artistId)}&type=album&limit=100&fmt=json`,
    { headers: { "User-Agent": USER_AGENT } }
  );

  if (!res.ok) {
    return NextResponse.json({ error: "MusicBrainz API error" }, { status: res.status });
  }

  const data = await res.json();

  const albums = (data["release-groups"] || []).map((rg: Record<string, unknown>) => ({
    musicbrainz_id: rg.id,
    title: rg.title,
    release_date: (rg["first-release-date"] as string) || "",
    cover_art_url: `https://coverartarchive.org/release-group/${rg.id}/front-250`,
  }));

  return NextResponse.json(albums);
}
