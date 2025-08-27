import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, Music2, Users, Heart, Album } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { authService } from "../api";
import type { UserSession } from "../types";

interface HomePageProps {
  sourceSession: UserSession | null;
  destSession: UserSession | null;
  setSourceSession: (session: UserSession | null) => void;
  setDestSession: (session: UserSession | null) => void;
}

function HomePage({
  sourceSession,
  destSession,
  setSourceSession,
  setDestSession,
}: HomePageProps) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  // Load existing sessions from localStorage on mount
  useEffect(() => {
    const loadSessions = async () => {
      const sourceSessionId = localStorage.getItem("sourceSessionId");
      const destSessionId = localStorage.getItem("destSessionId");

      if (sourceSessionId && !sourceSession) {
        try {
          const session = await authService.getSession(sourceSessionId);
          setSourceSession(session);
        } catch (error) {
          console.error("Failed to load source session:", error);
          localStorage.removeItem("sourceSessionId");
        }
      }

      if (destSessionId && !destSession) {
        try {
          const session = await authService.getSession(destSessionId);
          setDestSession(session);
        } catch (error) {
          console.error("Failed to load destination session:", error);
          localStorage.removeItem("destSessionId");
        }
      }
    };

    loadSessions();
    console.log("====================================");
    console.log(sourceSession);
    console.log("====================================");
  }, [sourceSession, destSession, setSourceSession, setDestSession]);

  const handleAuth = async (accountType: "source" | "destination") => {
    try {
      console.log("====================================");
      console.log();
      console.log("====================================");
      setIsLoading(accountType);
      const authUrl = await authService.getAuthUrl(accountType);
      window.location.href = authUrl;
    } catch (error) {
      console.error("Authentication error:", error);
      setIsLoading(null);
    }
  };

  const handleLogout = async (
    accountType: "source" | "destination",
    sessionId?: string
  ) => {
    if (sessionId) {
      try {
        await authService.logout(sessionId);
      } catch (error) {
        console.error("Logout error:", error);
      }
    }

    if (accountType === "source") {
      localStorage.removeItem("sourceSessionId");
      setSourceSession(null);
    } else {
      localStorage.removeItem("destSessionId");
      setDestSession(null);
    }
  };

  const canProceedToImport = sourceSession && destSession;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-foreground mb-4">
          Transfer Your Spotify Music
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Easily import playlists, liked songs, saved albums, and followed
          artists between Spotify accounts
        </p>

        {/* Features */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <Card>
            <CardContent className="text-center p-6">
              <Music2 className="h-8 w-8 text-spotify-green mx-auto mb-3" />
              <h3 className="font-semibold mb-2 text-foreground">Playlists</h3>
              <p className="text-sm text-muted-foreground">
                Transfer all your custom playlists
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-6">
              <Heart className="h-8 w-8 text-spotify-green mx-auto mb-3" />
              <h3 className="font-semibold mb-2 text-foreground">
                Liked Songs
              </h3>
              <p className="text-sm text-muted-foreground">
                Import your entire liked songs collection
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-6">
              <Album className="h-8 w-8 text-spotify-green mx-auto mb-3" />
              <h3 className="font-semibold mb-2 text-foreground">
                Saved Albums
              </h3>
              <p className="text-sm text-muted-foreground">
                Keep your saved album library
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-6">
              <Users className="h-8 w-8 text-spotify-green mx-auto mb-3" />
              <h3 className="font-semibold mb-2 text-foreground">Artists</h3>
              <p className="text-sm text-muted-foreground">
                Follow your favorite artists
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Authentication Section */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Source Account */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-foreground">
                Source Account
              </h2>
              <div className="text-muted-foreground text-sm">Step 1</div>
            </div>
            <p className="text-muted-foreground mb-6">
              Connect the Spotify account you want to import from
            </p>

            {sourceSession ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-muted/20 rounded-lg">
                  {sourceSession.user.images[0] && (
                    <img
                      src={sourceSession.user.images[0].url}
                      alt="Profile"
                      className="w-12 h-12 rounded-full"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-foreground">
                      {sourceSession.user.display_name}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() =>
                    handleLogout("source", sourceSession.sessionId)
                  }
                  variant="secondary"
                  size="sm"
                  className="w-full"
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => handleAuth("source")}
                disabled={isLoading === "source"}
                size="sm"
                className="w-full flex items-center justify-center gap-2"
              >
                <LogIn className="h-4 w-4" />
                {isLoading === "source"
                  ? "Connecting..."
                  : "Connect Source Account"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Destination Account */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-foreground">
                Destination Account
              </h2>
              <div className="text-muted-foreground text-sm">Step 2</div>
            </div>
            <p className="text-muted-foreground mb-6">
              Connect the Spotify account you want to import to
            </p>

            {destSession ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-muted/20 rounded-lg">
                  {destSession.user.images[0] && (
                    <img
                      src={destSession.user.images[0].url}
                      alt="Profile"
                      className="w-12 h-12 rounded-full"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-foreground">
                      {destSession.user.display_name}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() =>
                    handleLogout("destination", destSession.sessionId)
                  }
                  variant="secondary"
                  size="sm"
                  className="w-full"
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => handleAuth("destination")}
                disabled={isLoading === "destination" || !sourceSession}
                size="sm"
                className="w-full flex items-center justify-center gap-2"
              >
                <LogIn className="h-4 w-4" />
                {isLoading === "destination"
                  ? "Connecting..."
                  : "Connect Destination Account"}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Proceed Button */}
      {canProceedToImport && (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => navigate("/import")}
            className="px-6 py-2"
          >
            Start Import Process →
          </Button>
        </div>
      )}
    </div>
  );
}

export default HomePage;
