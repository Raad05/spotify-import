import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { authService } from "../api";
import type { UserSession } from "../types";

interface AuthSuccessProps {
  setSourceSession: (session: UserSession | null) => void;
  setDestSession: (session: UserSession | null) => void;
}

function AuthSuccess({ setSourceSession, setDestSession }: AuthSuccessProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const sessionId = searchParams.get("sessionId");
  const accountType = searchParams.get("accountType");

  useEffect(() => {
    const handleAuthSuccess = async () => {
      if (!sessionId || !accountType) {
        navigate("/error?message=Missing session data");
        return;
      }

      try {
        const session = await authService.getSession(sessionId);

        // Store session ID for future use
        if (accountType === "source") {
          localStorage.setItem("sourceSessionId", sessionId);
          setSourceSession(session);
        } else {
          localStorage.setItem("destSessionId", sessionId);
          setDestSession(session);
        }

        // Redirect to home after 2 seconds
        setTimeout(() => {
          navigate("/");
        }, 2000);
      } catch (error) {
        console.error("Error getting session:", error);
        navigate("/error?message=Failed to get session data");
      }
    };

    handleAuthSuccess();
  }, [sessionId, accountType, navigate, setSourceSession, setDestSession]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="mb-6">
          <CheckCircle className="h-16 w-16 text-spotify-green mx-auto" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-4">
          Authentication Successful!
        </h1>
        <p className="text-muted-foreground mb-4">
          Your {accountType} account has been connected successfully.
        </p>
        <p className="text-sm text-muted-foreground">
          Redirecting you back to the home page...
        </p>
      </div>
    </div>
  );
}

export default AuthSuccess;
