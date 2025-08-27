export interface SpotifyUser {
  id: string;
  display_name: string;
  email: string;
  images: Array<{ url: string; height?: number; width?: number }>;
}

export interface UserSession {
  sessionId: string;
  accountType: "source" | "destination";
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: SpotifyUser;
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
  artists: Array<{
    id: string;
    name: string;
  }>;
  album: {
    id: string;
    name: string;
    images: Array<{ url: string; height?: number; width?: number }>;
  };
  duration_ms: number;
  explicit: boolean;
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyAlbum {
  id: string;
  name: string;
  artists: Array<{
    id: string;
    name: string;
  }>;
  images: Array<{ url: string; height?: number; width?: number }>;
  release_date: string;
  total_tracks: number;
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyArtist {
  id: string;
  name: string;
  genres: string[];
  images: Array<{ url: string; height?: number; width?: number }>;
  followers: {
    total: number;
  };
  external_urls: {
    spotify: string;
  };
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
    id: string;
    name: string;
    success: boolean;
    tracksAdded: number;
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
