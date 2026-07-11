import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Home } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-9xl mb-4 bg-gradient-to-r from-[#0EA5E9] to-[#10B981] bg-clip-text text-transparent" style={{ fontWeight: 700 }}>
          404
        </h1>
        <h2 className="text-2xl mb-4 tracking-tight" style={{ letterSpacing: '-0.02em', fontWeight: 600 }}>
          Page Not Found
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/">
          <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#10B981] hover:from-[#0EA5E9]/90 hover:to-[#10B981]/90">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
