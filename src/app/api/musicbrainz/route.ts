import { NextRequest, NextResponse } from "next/server";

const MB_BASE = "https://musicbrainz.org/ws/2";
const USER_AGENT = "AlbumVault/1.0.0 (phernandezpedraz@uchicago.edu)";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");
  if (!query) {
    return NextResponse.json({ error: "Missing query parameter" }, { status: 400 });
  }

  const res = await fetch(
    `${MB_BASE}/release-group?query=${encodeURIComponent(query)}&type=album&limit=20&fmt=json`,
    { headers: { "User-Agent": USER_AGENT } }
  );

  if (!res.ok) {
    return NextResponse.json({ error: "MusicBrainz API error" }, { status: res.status });
  }

  const data = await res.json();

  const albums = (data["release-groups"] || []).map((rg: Record<string, unknown>) => {
    const artistCredit = rg["artist-credit"] as Array<{ artist: { id: string; name: string } }> | undefined;
    const artist = artistCredit?.[0]?.artist;
    const tags = (rg.tags as Array<{ name: string }> | undefined) || [];

    return {
      musicbrainz_id: rg.id,
      title: rg.title,
      artist: artist?.name || "Unknown Artist",
      artist_id: artist?.id || "",
      release_date: (rg["first-release-date"] as string) || "",
      track_count: 0,
      cover_art_url: `https://coverartarchive.org/release-group/${rg.id}/front-250`,
      tags: tags.map((t) => t.name).slice(0, 5),
    };
  });

  return NextResponse.json(albums);
}
