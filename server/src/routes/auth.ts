import express from "express";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { userSessions } from "../utils/sessionStore";
import dotenv from "dotenv";
import { UserSession } from "../types";

const router = express.Router();

// Load environment variables
dotenv.config();

// Spotify OAuth configuration
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID!;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET!;
const SPOTIFY_REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI!;

// Scopes required for the app
const SCOPES = [
  "playlist-read-private",
  "playlist-read-collaborative",
  "playlist-modify-private",
  "playlist-modify-public",
  "user-library-read",
  "user-library-modify",
  "user-follow-read",
  "user-follow-modify",
  "user-read-private",
].join(" ");

// Start OAuth flow
router.get(
  "/login/:accountType",
  (req: express.Request, res: express.Response) => {
    const { accountType } = req.params as {
      accountType: "source" | "destination";
    };
    const state = `${accountType}:${uuidv4()}`;

    // Debug logging
    console.log("🔍 Debug OAuth Config:");
    console.log("CLIENT_ID:", SPOTIFY_CLIENT_ID ? "✅ Set" : "❌ Undefined");
    console.log(
      "REDIRECT_URI:",
      SPOTIFY_REDIRECT_URI ? "✅ Set" : "❌ Undefined"
    );
    console.log("Values:", { SPOTIFY_CLIENT_ID, SPOTIFY_REDIRECT_URI });

    const authURL =
      `https://accounts.spotify.com/authorize?` +
      `client_id=${SPOTIFY_CLIENT_ID}&` +
      `response_type=code&` +
      `redirect_uri=${encodeURIComponent(SPOTIFY_REDIRECT_URI)}&` +
      `scope=${encodeURIComponent(SCOPES)}&` +
      `state=${state}`;

    console.log("🔗 Generated Auth URL:", authURL);

    res.json({ authURL });
  }
);

// Handle OAuth callback
router.get("/callback", async (req: express.Request, res: express.Response) => {
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect(
      `http://localhost:5173/error?message=${encodeURIComponent(
        error as string
      )}`
    );
  }

  if (!code || !state) {
    return res.redirect(
      "http://localhost:5173/error?message=Missing authorization code or state"
    );
  }

  const [accountType, sessionId] = (state as string).split(":");

  try {
    // Exchange authorization code for access token
    const tokenResponse = await axios.post(
      "https://accounts.spotify.com/api/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code: code as string,
        redirect_uri: SPOTIFY_REDIRECT_URI,
        client_id: SPOTIFY_CLIENT_ID,
        client_secret: SPOTIFY_CLIENT_SECRET,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, refresh_token, expires_in } = tokenResponse.data;

    // Get user profile
    const profileResponse = await axios.get("https://api.spotify.com/v1/me", {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });

    // Store session data
    const session: UserSession = {
      sessionId,
      accountType: accountType as "source" | "destination",
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresAt: Date.now() + expires_in * 1000,
      user: profileResponse.data,
    };

    userSessions.set(sessionId, session);

    // Redirect to success page
    res.redirect(
      `http://localhost:5173/auth/success?sessionId=${sessionId}&accountType=${accountType}`
    );
  } catch (error: any) {
    console.error(
      "OAuth callback error:",
      error.response?.data || error.message
    );
    res.redirect(
      `http://localhost:5173/error?message=${encodeURIComponent(
        error.response?.data?.error_description || "Authentication failed"
      )}`
    );
  }
});

// Get session data
router.get(
  "/session/:sessionId",
  (req: express.Request, res: express.Response): void => {
    const { sessionId } = req.params;
    const session = userSessions.get(sessionId);

    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    // Check if token is expired
    if (Date.now() >= session.expiresAt) {
      res.status(401).json({ error: "Session expired" });
      return;
    }

    // Return session data (without sensitive tokens)
    const { accessToken, refreshToken, ...publicSession } = session;
    res.json(publicSession);
  }
);

// Refresh access token
router.post(
  "/refresh/:sessionId",
  async (req: express.Request, res: express.Response): Promise<void> => {
    const { sessionId } = req.params;
    const session = userSessions.get(sessionId);

    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    try {
      const response = await axios.post(
        "https://accounts.spotify.com/api/token",
        new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: session.refreshToken,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${Buffer.from(
              `${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`
            ).toString("base64")}`,
          },
        }
      );

      const { access_token, expires_in } = response.data;

      // Update session with new token
      session.accessToken = access_token;
      session.expiresAt = Date.now() + expires_in * 1000;
      userSessions.set(sessionId, session);

      res.json({ success: true });
    } catch (error: any) {
      console.error(
        "Token refresh error:",
        error.response?.data || error.message
      );
      res.status(500).json({ error: "Failed to refresh token" });
    }
  }
);

// Logout (clear session)
router.post(
  "/logout/:sessionId",
  (req: express.Request, res: express.Response) => {
    const { sessionId } = req.params;
    userSessions.delete(sessionId);
    res.json({ success: true });
  }
);

export default router;
