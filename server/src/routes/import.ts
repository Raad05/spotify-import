import express, { Request, Response } from "express";
import axios, { AxiosRequestConfig } from "axios";
import { getAccessToken } from "../utils/sessionStore";

const router = express.Router();

interface TransferOptions {
  includePlaylists?: boolean;
  includeLikedSongs?: boolean;
  includeSavedAlbums?: boolean;
  includeFollowedArtists?: boolean;
  selectedPlaylists?: string[];
}

interface TransferRequest {
  sourceSessionId: string;
  destSessionId: string;
  options: TransferOptions;
}

interface TransferResults {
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

// Import data from source to destination account
router.post("/transfer", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sourceSessionId, destSessionId, options }: TransferRequest =
      req.body;

    if (!sourceSessionId || !destSessionId) {
      res.status(400).json({
        error: "Both source and destination session IDs are required",
      });
      return;
    }

    const {
      includePlaylists = false,
      includeLikedSongs = false,
      includeSavedAlbums = false,
      includeFollowedArtists = false,
      selectedPlaylists = [],
    } = options;

    const results: TransferResults = {
      playlists: [],
      likedSongs: { success: false, count: 0 },
      savedAlbums: { success: false, count: 0 },
      followedArtists: { success: false, count: 0 },
      errors: [],
    };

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

    // Helper function to get all items from paginated endpoint
    const getAllItems = async (
      sessionId: string,
      endpoint: string,
      itemsKey: string = "items"
    ): Promise<any[]> => {
      const allItems: any[] = [];
      let url: string | null = endpoint;

      do {
        const data = await spotifyRequest(sessionId, url);

        // Handle nested structure for followed artists
        if (itemsKey === "artists" && data.artists) {
          allItems.push(...data.artists.items);
          url = data.artists.next
            ? data.artists.next.replace("https://api.spotify.com/v1", "")
            : null;
        } else {
          allItems.push(...data[itemsKey]);
          url = data.next
            ? data.next.replace("https://api.spotify.com/v1", "")
            : null;
        }
      } while (url);

      return allItems;
    };

    try {
      // Transfer Playlists
      if (includePlaylists && selectedPlaylists.length > 0) {
        console.log("Starting playlist transfer...");

        for (const playlistId of selectedPlaylists) {
          try {
            // Get playlist details
            const playlist = await spotifyRequest(
              sourceSessionId,
              `/playlists/${playlistId}`
            );

            // Get all tracks from the playlist
            const tracks = await getAllItems(
              sourceSessionId,
              `/playlists/${playlistId}/tracks`
            );

            // Filter out local tracks and null tracks
            const validTracks = tracks
              .filter(
                (item: any) =>
                  item.track && item.track.uri && !item.track.is_local
              )
              .map((item: any) => item.track.uri);

            if (validTracks.length === 0) {
              results.errors.push(
                `Playlist "${playlist.name}" has no valid tracks to import`
              );
              continue;
            }

            // Create new playlist in destination account
            const newPlaylist = await spotifyRequest(
              destSessionId,
              "/me",
              "GET"
            ).then((user: any) =>
              spotifyRequest(
                destSessionId,
                `/users/${user.id}/playlists`,
                "POST",
                {
                  name: `${playlist.name} (Imported)`,
                  description:
                    playlist.description || "Imported from another account",
                  public: false,
                }
              )
            );

            // Add tracks to the new playlist in chunks
            const chunks: string[][] = [];
            for (let i = 0; i < validTracks.length; i += 100) {
              chunks.push(validTracks.slice(i, i + 100));
            }

            for (const chunk of chunks) {
              await spotifyRequest(
                destSessionId,
                `/playlists/${newPlaylist.id}/tracks`,
                "POST",
                {
                  uris: chunk,
                }
              );
            }

            results.playlists.push({
              name: playlist.name,
              id: newPlaylist.id,
              tracksCount: validTracks.length,
              success: true,
            });
          } catch (error: any) {
            console.error(
              `Error transferring playlist ${playlistId}:`,
              error.message
            );
            results.errors.push(
              `Failed to transfer playlist: ${error.message}`
            );
          }
        }
      }

      // Transfer Liked Songs
      if (includeLikedSongs) {
        console.log("Starting liked songs transfer...");

        try {
          const likedTracks = await getAllItems(sourceSessionId, "/me/tracks");
          const trackIds = likedTracks
            .filter((item: any) => item.track && !item.track.is_local)
            .map((item: any) => item.track.id);

          if (trackIds.length > 0) {
            // Save tracks in chunks of 50
            const chunks: string[][] = [];
            for (let i = 0; i < trackIds.length; i += 50) {
              chunks.push(trackIds.slice(i, i + 50));
            }

            for (const chunk of chunks) {
              await spotifyRequest(destSessionId, "/me/tracks", "PUT", null, {
                ids: chunk.join(","),
              });
            }

            results.likedSongs = { success: true, count: trackIds.length };
          }
        } catch (error: any) {
          console.error("Error transferring liked songs:", error.message);
          results.errors.push(
            `Failed to transfer liked songs: ${error.message}`
          );
        }
      }

      // Transfer Saved Albums
      if (includeSavedAlbums) {
        console.log("Starting saved albums transfer...");

        try {
          const savedAlbums = await getAllItems(sourceSessionId, "/me/albums");
          const albumIds = savedAlbums.map((item: any) => item.album.id);

          if (albumIds.length > 0) {
            // Save albums in chunks of 50
            const chunks: string[][] = [];
            for (let i = 0; i < albumIds.length; i += 50) {
              chunks.push(albumIds.slice(i, i + 50));
            }

            for (const chunk of chunks) {
              await spotifyRequest(destSessionId, "/me/albums", "PUT", null, {
                ids: chunk.join(","),
              });
            }

            results.savedAlbums = { success: true, count: albumIds.length };
          }
        } catch (error: any) {
          console.error("Error transferring saved albums:", error.message);
          results.errors.push(
            `Failed to transfer saved albums: ${error.message}`
          );
        }
      }

      // Transfer Followed Artists
      if (includeFollowedArtists) {
        console.log("Starting followed artists transfer...");

        try {
          const followedArtists = await getAllItems(
            sourceSessionId,
            "/me/following?type=artist",
            "artists"
          );
          const artistIds = followedArtists.map((artist: any) => artist.id);

          if (artistIds.length > 0) {
            // Follow artists in chunks of 50
            const chunks: string[][] = [];
            for (let i = 0; i < artistIds.length; i += 50) {
              chunks.push(artistIds.slice(i, i + 50));
            }

            for (const chunk of chunks) {
              await spotifyRequest(
                destSessionId,
                "/me/following",
                "PUT",
                null,
                {
                  type: "artist",
                  ids: chunk.join(","),
                }
              );
            }

            results.followedArtists = {
              success: true,
              count: artistIds.length,
            };
          }
        } catch (error: any) {
          console.error("Error transferring followed artists:", error.message);
          results.errors.push(
            `Failed to transfer followed artists: ${error.message}`
          );
        }
      }
    } catch (error: any) {
      console.error("Transfer error:", error.message);
      results.errors.push(`General transfer error: ${error.message}`);
    }

    res.json(results);
  } catch (error: any) {
    console.error(
      "Import transfer error:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to complete transfer" });
  }
});

export default router;
