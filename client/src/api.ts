import axios from "axios";
import type {
  SpotifyPlaylist,
  SpotifyTrack,
  SpotifyAlbum,
  SpotifyArtist,
  UserSession,
  ImportOptions,
  ImportResults,
} from "./types";

const API_BASE_URL = "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const authService = {
  async getAuthUrl(accountType: "source" | "destination"): Promise<string> {
    const response = await api.get(`/auth/login/${accountType}`);
    return response.data.authURL;
  },

  async getSession(sessionId: string): Promise<UserSession> {
    const response = await api.get(`/auth/session/${sessionId}`);
    return response.data;
  },

  async logout(sessionId: string): Promise<void> {
    await api.post(`/auth/logout/${sessionId}`);
  },

  async refreshToken(sessionId: string): Promise<void> {
    await api.post(`/auth/refresh/${sessionId}`);
  },
};

export const spotifyService = {
  async getPlaylists(
    sessionId: string,
    limit = 50,
    offset = 0
  ): Promise<{ items: SpotifyPlaylist[]; total: number }> {
    const response = await api.get(`/api/spotify/${sessionId}/playlists`, {
      params: { limit, offset },
    });
    return response.data;
  },

  async getPlaylistTracks(
    sessionId: string,
    playlistId: string,
    limit = 100,
    offset = 0
  ): Promise<{ items: Array<{ track: SpotifyTrack }>; total: number }> {
    const response = await api.get(
      `/api/spotify/${sessionId}/playlists/${playlistId}/tracks`,
      {
        params: { limit, offset },
      }
    );
    return response.data;
  },

  async getLikedSongs(
    sessionId: string,
    limit = 50,
    offset = 0
  ): Promise<{ items: Array<{ track: SpotifyTrack }>; total: number }> {
    const response = await api.get(`/api/spotify/${sessionId}/tracks`, {
      params: { limit, offset },
    });
    return response.data;
  },

  async getSavedAlbums(
    sessionId: string,
    limit = 50,
    offset = 0
  ): Promise<{ items: Array<{ album: SpotifyAlbum }>; total: number }> {
    const response = await api.get(`/api/spotify/${sessionId}/albums`, {
      params: { limit, offset },
    });
    return response.data;
  },

  async getFollowedArtists(
    sessionId: string,
    limit = 50,
    after?: string
  ): Promise<{
    artists: { items: SpotifyArtist[]; total: number; next?: string };
  }> {
    const response = await api.get(`/api/spotify/${sessionId}/artists`, {
      params: { limit, after },
    });
    return response.data;
  },
};

export const importService = {
  async transferData(
    sourceSessionId: string,
    destSessionId: string,
    options: ImportOptions
  ): Promise<ImportResults> {
    const response = await api.post("/api/import/transfer", {
      sourceSessionId,
      destSessionId,
      options,
    });
    return response.data;
  },
};
