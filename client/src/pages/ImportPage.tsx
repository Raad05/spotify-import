import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Music2,
  Heart,
  Album,
  Users,
  CheckCircle,
  XCircle,
  Loader,
  ArrowRight,
  User,
  Download,
} from "lucide-react";
import { spotifyService, importService } from "../api";
import type {
  UserSession,
  SpotifyPlaylist,
  ImportOptions,
  ImportResults,
} from "../types";

// shadcn/ui components
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Toggle } from "@/components/ui/toggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";

interface ImportPageProps {
  sourceSession: UserSession | null;
  destSession: UserSession | null;
}

function ImportPage({ sourceSession, destSession }: ImportPageProps) {
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [importOptions, setImportOptions] = useState<ImportOptions>({
    includePlaylists: false,
    includeLikedSongs: false,
    includeSavedAlbums: false,
    includeFollowedArtists: false,
    selectedPlaylists: [],
  });
  const [importResults, setImportResults] = useState<ImportResults | null>(
    null
  );
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    if (!sourceSession || !destSession) {
      navigate("/");
      return;
    }

    const loadPlaylists = async () => {
      const sourceSessionId = localStorage.getItem("sourceSessionId");
      if (!sourceSessionId) return;

      setLoadingPlaylists(true);
      try {
        const data = await spotifyService.getPlaylists(sourceSessionId);
        setPlaylists(data.items);
      } catch (error) {
        console.error("Error loading playlists:", error);
      } finally {
        setLoadingPlaylists(false);
      }
    };

    loadPlaylists();
  }, [sourceSession, destSession, navigate]);

  const handlePlaylistToggle = (playlistId: string) => {
    setImportOptions((prev) => ({
      ...prev,
      selectedPlaylists: prev.selectedPlaylists.includes(playlistId)
        ? prev.selectedPlaylists.filter((id) => id !== playlistId)
        : [...prev.selectedPlaylists, playlistId],
    }));
  };

  const handleStartImport = async () => {
    const sourceSessionId = localStorage.getItem("sourceSessionId");
    const destSessionId = localStorage.getItem("destSessionId");

    if (!sourceSessionId || !destSessionId) {
      alert("Missing session data. Please reconnect your accounts.");
      navigate("/");
      return;
    }

    if (
      !importOptions.includePlaylists &&
      !importOptions.includeLikedSongs &&
      !importOptions.includeSavedAlbums &&
      !importOptions.includeFollowedArtists
    ) {
      alert("Please select at least one item to import.");
      return;
    }

    setIsImporting(true);
    try {
      const results = await importService.transferData(
        sourceSessionId,
        destSessionId,
        importOptions
      );
      setImportResults(results);
    } catch (error) {
      console.error("Import error:", error);
      alert("An error occurred during import. Please try again.");
    } finally {
      setIsImporting(false);
    }
  };

  if (!sourceSession || !destSession) {
    return null;
  }

  // Import Results View
  if (importResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-spotify-black via-gray-900 to-spotify-black p-6">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <Card className="mb-8 border-green-500/20 bg-green-500/5">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <CardTitle className="text-3xl text-white">
                Import Complete!
              </CardTitle>
              <CardDescription className="text-lg text-green-400">
                Your music has been transferred successfully
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Results Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="playlists">Playlists</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="errors">Issues</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Music2 className="h-5 w-5 text-green-500" />
                      <Badge variant="secondary">
                        {importResults.playlists.length}
                      </Badge>
                    </div>
                    <CardTitle className="text-sm text-gray-300">
                      Playlists
                    </CardTitle>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Heart className="h-5 w-5 text-red-500" />
                      <Badge variant="secondary">
                        {importResults.likedSongs.count}
                      </Badge>
                    </div>
                    <CardTitle className="text-sm text-gray-300">
                      Liked Songs
                    </CardTitle>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Album className="h-5 w-5 text-blue-500" />
                      <Badge variant="secondary">
                        {importResults.savedAlbums.count}
                      </Badge>
                    </div>
                    <CardTitle className="text-sm text-gray-300">
                      Albums
                    </CardTitle>
                  </CardHeader>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Users className="h-5 w-5 text-purple-500" />
                      <Badge variant="secondary">
                        {importResults.followedArtists.count}
                      </Badge>
                    </div>
                    <CardTitle className="text-sm text-gray-300">
                      Artists
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="playlists">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Music2 className="h-5 w-5 text-green-500" />
                    Imported Playlists ({importResults.playlists.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {importResults.playlists.map((playlist, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/10"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-muted/20 flex items-center justify-center">
                          <Music2 className="h-4 w-4 text-green-500" />
                        </div>
                        <span className="font-medium">{playlist.name}</span>
                      </div>
                      <Badge variant="outline">
                        {playlist.tracksCount} tracks
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="content" className="space-y-4">
              {importResults.likedSongs.success && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-red-500" />
                      Liked Songs
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span>
                        Successfully imported {importResults.likedSongs.count}{" "}
                        liked songs
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {importResults.savedAlbums.success && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Album className="h-5 w-5 text-blue-500" />
                      Saved Albums
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span>
                        Successfully imported {importResults.savedAlbums.count}{" "}
                        albums
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {importResults.followedArtists.success && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-purple-500" />
                      Followed Artists
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span>
                        Successfully followed{" "}
                        {importResults.followedArtists.count} artists
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="errors">
              {importResults.errors.length > 0 ? (
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-400">
                      <XCircle className="h-5 w-5" />
                      Issues Encountered ({importResults.errors.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {importResults.errors.map((error, index) => (
                      <div
                        key={index}
                        className="p-3 rounded-lg bg-red-500/10 text-red-300 border border-red-500/20"
                      >
                        {error}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <p className="text-gray-300">
                      No issues encountered during import
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-center mt-8">
            <Button
              onClick={() => navigate("/")}
              size="sm"
              className="bg-spotify-green hover:bg-spotify-green/90"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Main Import Interface
  return (
    <div className="min-h-screen bg-gradient-to-br from-spotify-black via-gray-900 to-spotify-black p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Import Your Music
          </h1>
          <div className="flex items-center justify-center gap-4 text-lg">
            <div className="flex items-center gap-2 px-4 py-2 bg-muted/10 rounded-full">
              <User className="h-5 w-5 text-green-500" />
              <span className="text-white font-medium">
                {sourceSession.user.display_name}
              </span>
            </div>
            <ArrowRight className="h-5 w-5 text-gray-400" />
            <div className="flex items-center gap-2 px-4 py-2 bg-muted/10 rounded-full">
              <User className="h-5 w-5 text-green-500" />
              <span className="text-white font-medium">
                {destSession.user.display_name}
              </span>
            </div>
          </div>
          <p className="text-gray-300 mt-2">
            Select what content you'd like to transfer between your Spotify
            accounts
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Import Options */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Music2 className="h-5 w-5 text-green-500" />
                  Playlists
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Transfer your custom playlists and their tracks
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="playlists"
                    checked={importOptions.includePlaylists}
                    onCheckedChange={(checked) =>
                      setImportOptions((prev) => ({
                        ...prev,
                        includePlaylists: checked,
                      }))
                    }
                  />
                  <label htmlFor="playlists" className="text-sm font-medium">
                    Include playlists in import
                  </label>
                </div>

                {importOptions.includePlaylists && (
                  <div className="space-y-3 border-l-2 border-green-500/20 pl-4">
                    {loadingPlaylists ? (
                      <div className="flex items-center gap-2">
                        <Loader className="h-4 w-4 animate-spin" />
                        <span className="text-sm text-gray-300">
                          Loading playlists...
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            Available Playlists ({playlists.length})
                          </span>
                          <Toggle
                            pressed={
                              importOptions.selectedPlaylists.length ===
                              playlists.length
                            }
                            onPressedChange={(pressed) => {
                              if (pressed) {
                                // Select all playlists
                                const allPlaylistIds = playlists.map(
                                  (p) => p.id
                                );
                                setImportOptions((prev) => ({
                                  ...prev,
                                  selectedPlaylists: allPlaylistIds,
                                }));
                              } else {
                                // Deselect all playlists
                                setImportOptions((prev) => ({
                                  ...prev,
                                  selectedPlaylists: [],
                                }));
                              }
                            }}
                            size="sm"
                            variant="outline"
                          >
                            {importOptions.selectedPlaylists.length ===
                            playlists.length
                              ? "Deselect All"
                              : "Select All"}
                          </Toggle>
                        </div>
                        <div className="max-h-48 overflow-y-auto space-y-2">
                          {playlists.map((playlist) => (
                            <div
                              key={playlist.id}
                              className="flex items-center space-x-3"
                            >
                              <Toggle
                                pressed={importOptions.selectedPlaylists.includes(
                                  playlist.id
                                )}
                                onPressedChange={() =>
                                  handlePlaylistToggle(playlist.id)
                                }
                                size="sm"
                                variant="outline"
                                className="h-auto p-2 justify-start space-x-3 w-full"
                              >
                                <div className="w-8 h-8 rounded-md bg-muted/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                                  {playlist.images?.[0]?.url ? (
                                    <img
                                      src={playlist.images[0].url}
                                      alt={playlist.name}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                        e.currentTarget.parentElement!.innerHTML =
                                          '<div class="text-green-500"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg></div>';
                                      }}
                                    />
                                  ) : (
                                    <Music2 className="h-4 w-4 text-green-500" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0 text-left">
                                  <div className="text-sm font-medium">
                                    {playlist.name}
                                  </div>
                                  <div className="text-xs text-gray-400">
                                    {playlist.tracks.total} tracks •{" "}
                                    {playlist.owner.display_name}
                                  </div>
                                </div>
                              </Toggle>
                            </div>
                          ))}
                        </div>
                        {importOptions.selectedPlaylists.length > 0 && (
                          <Badge variant="secondary" className="w-fit">
                            {importOptions.selectedPlaylists.length} selected
                          </Badge>
                        )}
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  Liked Songs
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Transfer all your liked/saved tracks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="liked-songs"
                    checked={importOptions.includeLikedSongs}
                    onCheckedChange={(checked) =>
                      setImportOptions((prev) => ({
                        ...prev,
                        includeLikedSongs: checked,
                      }))
                    }
                  />
                  <label htmlFor="liked-songs" className="text-sm font-medium">
                    Include liked songs in import
                  </label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Album className="h-5 w-5 text-blue-500" />
                  Saved Albums
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Transfer your saved album collection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="saved-albums"
                    checked={importOptions.includeSavedAlbums}
                    onCheckedChange={(checked) =>
                      setImportOptions((prev) => ({
                        ...prev,
                        includeSavedAlbums: checked,
                      }))
                    }
                  />
                  <label htmlFor="saved-albums" className="text-sm font-medium">
                    Include saved albums in import
                  </label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-500" />
                  Followed Artists
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Transfer your followed artists
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="followed-artists"
                    checked={importOptions.includeFollowedArtists}
                    onCheckedChange={(checked) =>
                      setImportOptions((prev) => ({
                        ...prev,
                        includeFollowedArtists: checked,
                      }))
                    }
                  />
                  <label
                    htmlFor="followed-artists"
                    className="text-sm font-medium"
                  >
                    Include followed artists in import
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Import Preview & Action */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5 text-green-500" />
                  Import Summary
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Review what will be imported
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/5">
                    <div className="flex items-center gap-2">
                      <Music2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Playlists</span>
                    </div>
                    <Badge
                      variant={
                        importOptions.includePlaylists ? "default" : "outline"
                      }
                    >
                      {importOptions.includePlaylists
                        ? `${importOptions.selectedPlaylists.length} selected`
                        : "Not selected"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/5">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-red-500" />
                      <span className="text-sm">Liked Songs</span>
                    </div>
                    <Badge
                      variant={
                        importOptions.includeLikedSongs ? "default" : "outline"
                      }
                    >
                      {importOptions.includeLikedSongs
                        ? "Included"
                        : "Not selected"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/5">
                    <div className="flex items-center gap-2">
                      <Album className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Saved Albums</span>
                    </div>
                    <Badge
                      variant={
                        importOptions.includeSavedAlbums ? "default" : "outline"
                      }
                    >
                      {importOptions.includeSavedAlbums
                        ? "Included"
                        : "Not selected"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/5">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-purple-500" />
                      <span className="text-sm">Followed Artists</span>
                    </div>
                    <Badge
                      variant={
                        importOptions.includeFollowedArtists
                          ? "default"
                          : "outline"
                      }
                    >
                      {importOptions.includeFollowedArtists
                        ? "Included"
                        : "Not selected"}
                    </Badge>
                  </div>
                </div>

                <Separator />

                {isImporting ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Loader className="h-4 w-4 animate-spin text-green-500" />
                      <span className="text-sm text-green-500">
                        Importing your music...
                      </span>
                    </div>
                    <Progress value={33} className="h-2" />
                    <p className="text-xs text-gray-400">
                      This may take a few minutes depending on the amount of
                      content
                    </p>
                  </div>
                ) : (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        className="w-full bg-spotify-green hover:bg-spotify-green/90"
                        size="sm"
                        disabled={
                          !importOptions.includePlaylists &&
                          !importOptions.includeLikedSongs &&
                          !importOptions.includeSavedAlbums &&
                          !importOptions.includeFollowedArtists
                        }
                      >
                        Start Import
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Import</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will transfer the selected content from{" "}
                          <strong>{sourceSession.user.display_name}</strong>'s
                          account to{" "}
                          <strong>{destSession.user.display_name}</strong>'s
                          account. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleStartImport}
                          className="bg-spotify-green hover:bg-spotify-green/90"
                        >
                          Confirm Import
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </CardContent>
            </Card>

            {/* Account Info Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Connected Accounts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/10">
                  <div className="w-8 h-8 rounded-full bg-muted/20 flex items-center justify-center overflow-hidden">
                    {sourceSession.user.images?.[0]?.url ? (
                      <img
                        src={sourceSession.user.images[0].url}
                        alt="Source account"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.parentElement!.innerHTML =
                            '<div class="text-green-500"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg></div>';
                        }}
                      />
                    ) : (
                      <User className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-500">
                      Source Account
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {sourceSession.user.display_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-500/10">
                  <div className="w-8 h-8 rounded-full bg-muted/20 flex items-center justify-center overflow-hidden">
                    {destSession.user.images?.[0]?.url ? (
                      <img
                        src={destSession.user.images[0].url}
                        alt="Destination account"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.parentElement!.innerHTML =
                            '<div class="text-blue-500"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg></div>';
                        }}
                      />
                    ) : (
                      <User className="h-4 w-4 text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-blue-500">
                      Destination Account
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {destSession.user.display_name}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Back Button */}
        <div className="flex justify-center mt-8">
          <Button variant="outline" onClick={() => navigate("/")} size="sm">
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ImportPage;
