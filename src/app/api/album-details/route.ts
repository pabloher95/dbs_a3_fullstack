import { NextRequest, NextResponse } from "next/server";

const MB_BASE = "https://musicbrainz.org/ws/2";
const USER_AGENT = "AlbumVault/1.0.0 (phernandezpedraz@uchicago.edu)";

export async function GET(request: NextRequest) {
  const mbid = request.nextUrl.searchParams.get("mbid");
  if (!mbid) {
    return NextResponse.json({ error: "Missing mbid parameter" }, { status: 400 });
  }

  // Fetch release-group with releases and artist credits
  const rgRes = await fetch(
    `${MB_BASE}/release-group/${encodeURIComponent(mbid)}?inc=releases+tags+artist-credits&fmt=json`,
    { headers: { "User-Agent": USER_AGENT } }
  );

  if (!rgRes.ok) {
    return NextResponse.json({ error: "MusicBrainz API error" }, { status: rgRes.status });
  }

  const rgData = await rgRes.json();
  const releases = (rgData.releases || []) as Array<{
    id: string;
    date?: string;
    country?: string;
    status?: string;
  }>;

  // Pick the first official release, or just the first one
  const release =
    releases.find((r) => r.status === "Official") || releases[0];

  let tracks: Array<{ position: number; title: string; length: number | null }> = [];

  if (release) {
    // Fetch the release with recordings to get track listing
    const relRes = await fetch(
      `${MB_BASE}/release/${release.id}?inc=recordings&fmt=json`,
      { headers: { "User-Agent": USER_AGENT } }
    );

    if (relRes.ok) {
      const relData = await relRes.json();
      const media = (relData.media || []) as Array<{
        tracks: Array<{
          position: number;
          title: string;
          length: number | null;
        }>;
      }>;

      tracks = media.flatMap((m) =>
        (m.tracks || []).map((t) => ({
          position: t.position,
          title: t.title,
          length: t.length,
        }))
      );
    }
  }

  const tags = ((rgData.tags || []) as Array<{ name: string; count: number }>)
    .sort((a, b) => b.count - a.count)
    .map((t) => t.name);

  const artistCredit = rgData["artist-credit"] as
    | Array<{ artist: { id: string; name: string } }>
    | undefined;
  const artist = artistCredit?.[0]?.artist;

  return NextResponse.json({
    title: rgData.title || null,
    artist: artist?.name || "Unknown Artist",
    artist_id: artist?.id || "",
    release_date: (rgData["first-release-date"] as string) || "",
    cover_art_url: `https://coverartarchive.org/release-group/${mbid}/front-250`,
    disambiguation: rgData.disambiguation || null,
    primary_type: rgData["primary-type"] || null,
    tags,
    tracks,
  });
}
