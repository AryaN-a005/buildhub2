import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Layout } from "../components/Layout";
import Button from "../components/Button";
import Card from "../components/Card";

export default function NotFound() {
  const location = useLocation();

  useEffect(() => {
    const logNotFoundError = async () => {
      const timestamp = new Date().toISOString();
      const referrer = document.referrer;
      const userAgent = navigator.userAgent;

      console.error("404 Error", {
        path: location.pathname,
        timestamp,
        referrer: referrer || "direct",
        userAgent,
      });

      try {
        await fetch('/api/logs/404', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            path: location.pathname,
            timestamp,
            referrer: referrer || "direct",
            userAgent,
          }),
        });
      } catch (error) {
        console.warn("Failed to log 404 error to server", error);
      }
    };

    logNotFoundError();
  }, [location.pathname]);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4">404</h1>
          <p className="text-gray-400 mb-4">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <Card className="max-w-lg mx-auto text-center py-8">
          <div className="mb-6">
            <p className="text-gray-400 mb-4">
              Attempted to access:
            </p>
            <code className="bg-dark-card px-2 py-1 rounded text-sm font-mono text-gray-300">
              {location.pathname}
            </code>
          </div>
          <p className="text-gray-400 mb-6">
            We couldn't find what you were looking for. Let's get you back on track.
          </p>
          <Link to="/">
            <Button variant="primary" size="lg">
              Return to Home
            </Button>
          </Link>
        </Card>
      </div>
    </Layout>
  );
}
