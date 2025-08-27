import express, { Request, Response } from "express";
import axios, { AxiosRequestConfig } from "axios";
import { getAccessToken } from "../utils/sessionStore";

const router = express.Router();

// Helper function to make Spotify API calls
const spotifyRequest = async (
  sessionId: string,
  endpoint: string,
  method: string = "GET",
  data: any = null,
  params: Record<string, any> | null = null
): Promise<any> => {
  const accessToken = getAccessToken(sessionId);
  if (!accessToken) {
    throw new Error("No access token found");
  }

  const config: AxiosRequestConfig = {
    method: method as any,
    url: `https://api.spotify.com/v1${endpoint}`,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  };

  if (data) config.data = data;
  if (params) config.params = params;

  const response = await axios(config);
  return response.data;
};

// Get user's playlists
router.get("/:sessionId/playlists", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const data = await spotifyRequest(sessionId, "/me/playlists", "GET", null, {
      limit: Number(limit),
      offset: Number(offset),
    });
    res.json(data);
  } catch (error: any) {
    console.error(
      "Error fetching playlists:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to fetch playlists" });
  }
});

// Get playlist tracks
router.get(
  "/:sessionId/playlists/:playlistId/tracks",
  async (req: Request, res: Response) => {
    try {
      const { sessionId, playlistId } = req.params;
      const { limit = 100, offset = 0 } = req.query;

      const data = await spotifyRequest(
        sessionId,
        `/playlists/${playlistId}/tracks`,
        "GET",
        null,
        { limit: Number(limit), offset: Number(offset) }
      );
      res.json(data);
    } catch (error: any) {
      console.error(
        "Error fetching playlist tracks:",
        error.response?.data || error.message
      );
      res.status(500).json({ error: "Failed to fetch playlist tracks" });
    }
  }
);

// Get user's saved tracks (liked songs)
router.get("/:sessionId/tracks", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const data = await spotifyRequest(sessionId, "/me/tracks", "GET", null, {
      limit: Number(limit),
      offset: Number(offset),
    });
    res.json(data);
  } catch (error: any) {
    console.error(
      "Error fetching saved tracks:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to fetch saved tracks" });
  }
});

// Get user's saved albums
router.get("/:sessionId/albums", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const data = await spotifyRequest(sessionId, "/me/albums", "GET", null, {
      limit: Number(limit),
      offset: Number(offset),
    });
    res.json(data);
  } catch (error: any) {
    console.error(
      "Error fetching saved albums:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to fetch saved albums" });
  }
});

// Get user's followed artists
router.get("/:sessionId/artists", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { limit = 50, after } = req.query;

    const params: Record<string, any> = {
      type: "artist",
      limit: Number(limit),
    };
    if (after) params.after = after;

    const data = await spotifyRequest(
      sessionId,
      "/me/following",
      "GET",
      null,
      params
    );
    res.json(data);
  } catch (error: any) {
    console.error(
      "Error fetching followed artists:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to fetch followed artists" });
  }
});

// Create a new playlist
router.post("/:sessionId/playlists", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { name, description = "", public: isPublic = false } = req.body;

    // First get user ID
    const userProfile = await spotifyRequest(sessionId, "/me");

    const playlistData = {
      name,
      description,
      public: isPublic,
    };

    const data = await spotifyRequest(
      sessionId,
      `/users/${userProfile.id}/playlists`,
      "POST",
      playlistData
    );
    res.json(data);
  } catch (error: any) {
    console.error(
      "Error creating playlist:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to create playlist" });
  }
});

// Add tracks to playlist
router.post(
  "/:sessionId/playlists/:playlistId/tracks",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId, playlistId } = req.params;
      const { uris }: { uris: string[] } = req.body;

      if (!uris || !Array.isArray(uris) || uris.length === 0) {
        res.status(400).json({ error: "URIs array is required" });
        return;
      }

      // Spotify API allows max 100 tracks per request
      const chunks: string[][] = [];
      for (let i = 0; i < uris.length; i += 100) {
        chunks.push(uris.slice(i, i + 100));
      }

      const results = [];
      for (const chunk of chunks) {
        const data = await spotifyRequest(
          sessionId,
          `/playlists/${playlistId}/tracks`,
          "POST",
          { uris: chunk }
        );
        results.push(data);
      }

      res.json({ results, totalTracks: uris.length });
    } catch (error: any) {
      console.error(
        "Error adding tracks to playlist:",
        error.response?.data || error.message
      );
      res.status(500).json({ error: "Failed to add tracks to playlist" });
    }
  }
);

// Save tracks to library (like songs)
router.put(
  "/:sessionId/tracks",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const { ids }: { ids: string[] } = req.body;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        res.status(400).json({ error: "IDs array is required" });
        return;
      }

      // Spotify API allows max 50 tracks per request
      const chunks: string[][] = [];
      for (let i = 0; i < ids.length; i += 50) {
        chunks.push(ids.slice(i, i + 50));
      }

      const results = [];
      for (const chunk of chunks) {
        await spotifyRequest(sessionId, "/me/tracks", "PUT", null, {
          ids: chunk.join(","),
        });
        results.push({ success: true, count: chunk.length });
      }

      res.json({ results, totalTracks: ids.length });
    } catch (error: any) {
      console.error(
        "Error saving tracks:",
        error.response?.data || error.message
      );
      res.status(500).json({ error: "Failed to save tracks" });
    }
  }
);

// Save albums to library
router.put(
  "/:sessionId/albums",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const { ids }: { ids: string[] } = req.body;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        res.status(400).json({ error: "IDs array is required" });
        return;
      }

      // Spotify API allows max 50 albums per request
      const chunks: string[][] = [];
      for (let i = 0; i < ids.length; i += 50) {
        chunks.push(ids.slice(i, i + 50));
      }

      const results = [];
      for (const chunk of chunks) {
        await spotifyRequest(sessionId, "/me/albums", "PUT", null, {
          ids: chunk.join(","),
        });
        results.push({ success: true, count: chunk.length });
      }

      res.json({ results, totalAlbums: ids.length });
    } catch (error: any) {
      console.error(
        "Error saving albums:",
        error.response?.data || error.message
      );
      res.status(500).json({ error: "Failed to save albums" });
    }
  }
);

// Follow artists
router.put(
  "/:sessionId/artists",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const { ids }: { ids: string[] } = req.body;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        res.status(400).json({ error: "IDs array is required" });
        return;
      }

      // Spotify API allows max 50 artists per request
      const chunks: string[][] = [];
      for (let i = 0; i < ids.length; i += 50) {
        chunks.push(ids.slice(i, i + 50));
      }

      const results = [];
      for (const chunk of chunks) {
        await spotifyRequest(sessionId, "/me/following", "PUT", null, {
          type: "artist",
          ids: chunk.join(","),
        });
        results.push({ success: true, count: chunk.length });
      }

      res.json({ results, totalArtists: ids.length });
    } catch (error: any) {
      console.error(
        "Error following artists:",
        error.response?.data || error.message
      );
      res.status(500).json({ error: "Failed to follow artists" });
    }
  }
);

export default router;
