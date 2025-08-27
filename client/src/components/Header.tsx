import { Music } from "lucide-react";
import type { UserSession } from "../types";

interface HeaderProps {
  sourceSession: UserSession | null;
  destSession: UserSession | null;
}

function Header({ sourceSession, destSession }: HeaderProps) {
  return (
    <header className="bg-card shadow-lg border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-spotify-green p-2 rounded-full">
              <Music className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Spotify Import
              </h1>
              <p className="text-muted-foreground text-sm">
                Transfer your music between accounts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {sourceSession && (
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Source Account</p>
                <p className="font-semibold text-foreground">
                  {sourceSession.user.display_name}
                </p>
              </div>
            )}

            {sourceSession && destSession && (
              <div className="text-muted-foreground">→</div>
            )}

            {destSession && (
              <div className="text-right">
                <p className="text-sm text-muted-foreground">
                  Destination Account
                </p>
                <p className="font-semibold text-foreground">
                  {destSession.user.display_name}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
