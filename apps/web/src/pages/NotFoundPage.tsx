import { Link } from 'react-router-dom';
import { Shell } from '@/components/ui/shell';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Shell className="py-24 text-center">
        <div className="text-gradient text-8xl font-bold">404</div>
        <h1 className="mt-4 text-2xl font-semibold">Page not found</h1>
        <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
          The page you're looking for doesn't exist. Let's get you back to the automations.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Button asChild>
            <Link to="/templates">Browse templates</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Go home</Link>
          </Button>
        </div>
      </Shell>
    </div>
  );
}
