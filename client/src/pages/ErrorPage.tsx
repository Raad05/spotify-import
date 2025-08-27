import { useSearchParams, Link } from "react-router-dom";
import { XCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

function ErrorPage() {
  const [searchParams] = useSearchParams();
  const message = searchParams.get("message") || "An unknown error occurred";

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="mb-6">
          <XCircle className="h-16 w-16 text-red-500 mx-auto" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-4">
          Oops! Something went wrong
        </h1>
        <p className="text-muted-foreground mb-6">{message}</p>
        <Button asChild size="sm">
          <Link to="/" className="inline-flex items-center gap-2">
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default ErrorPage;
