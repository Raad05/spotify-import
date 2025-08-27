import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import { userSessions } from "./utils/sessionStore";
import authRoutes from "./routes/auth";
import spotifyRoutes from "./routes/spotify";
import importRoutes from "./routes/import";
import { UserSession } from "./types";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/api/spotify", spotifyRoutes);
app.use("/api/import", importRoutes);

// Spotify OAuth callback route (at root level)
app.get(
  "/callback",
  async (req: express.Request, res: express.Response): Promise<void> => {
    const { code, state, error } = req.query;

    if (error) {
      res.redirect(
        `http://localhost:5173/error?message=${encodeURIComponent(
          error as string
        )}`
      );
      return;
    }

    if (!code || !state) {
      res.redirect(
        "http://localhost:5173/error?message=Missing authorization code or state"
      );
      return;
    }

    const [accountType, sessionId] = (state as string).split(":");

    try {
      // Exchange authorization code for access token
      const tokenResponse = await axios.post(
        "https://accounts.spotify.com/api/token",
        new URLSearchParams({
          grant_type: "authorization_code",
          code: code as string,
          redirect_uri: process.env.SPOTIFY_REDIRECT_URI!,
          client_id: process.env.SPOTIFY_CLIENT_ID!,
          client_secret: process.env.SPOTIFY_CLIENT_SECRET!,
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
  }
);

// Health check
app.get("/health", (req: express.Request, res: express.Response): void => {
  res.json({ status: "OK", message: "Spotify Import Server is running" });
});

// Debug endpoint to check redirect URI
app.get(
  "/debug/redirect-uri",
  (req: express.Request, res: express.Response): void => {
    res.json({
      configured_redirect_uri: process.env.SPOTIFY_REDIRECT_URI,
      client_id: process.env.SPOTIFY_CLIENT_ID,
      message: "This is what your backend is configured to use",
    });
  }
);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Frontend should be running on http://localhost:5173`);
});
