export interface Album {
  musicbrainz_id: string;
  title: string;
  artist: string;
  artist_id: string;
  release_date: string;
  track_count: number;
  cover_art_url: string | null;
  tags: string[];
}

export interface SavedAlbum extends Album {
  id: string;
  user_id: string;
  rating: number | null;
  listened: boolean;
  created_at: string;
}
