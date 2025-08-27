export interface SpotifyUser {
  display_name: string;
  images: Array<{ url: string; height?: number; width?: number }>;
}

export interface UserSession {
  sessionId: string;
  accountType: "source" | "destination";
  user: SpotifyUser;
  expiresAt: number;
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string;
  public: boolean;
  tracks: {
    total: number;
  };
  images: Array<{ url: string; height?: number; width?: number }> | null;
  owner: {
    id: string;
    display_name: string;
  };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ id: string; name: string }>;
  album: {
    id: string;
    name: string;
    images: Array<{ url: string; height?: number; width?: number }>;
  };
  uri: string;
  is_local: boolean;
}

export interface SpotifyAlbum {
  id: string;
  name: string;
  artists: Array<{ id: string; name: string }>;
  images: Array<{ url: string; height?: number; width?: number }>;
  release_date: string;
  total_tracks: number;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  images: Array<{ url: string; height?: number; width?: number }>;
  followers: {
    total: number;
  };
  genres: string[];
}

export interface ImportOptions {
  includePlaylists: boolean;
  includeLikedSongs: boolean;
  includeSavedAlbums: boolean;
  includeFollowedArtists: boolean;
  selectedPlaylists: string[];
}

export interface ImportResults {
  playlists: Array<{
    name: string;
    id: string;
    tracksCount: number;
    success: boolean;
  }>;
  likedSongs: {
    success: boolean;
    count: number;
  };
  savedAlbums: {
    success: boolean;
    count: number;
  };
  followedArtists: {
    success: boolean;
    count: number;
  };
  errors: string[];
}
