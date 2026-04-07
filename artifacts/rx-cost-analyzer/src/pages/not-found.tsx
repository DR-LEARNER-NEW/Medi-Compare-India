import { Link } from "wouter";
import { Pill } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="bg-primary/10 p-4 rounded-full mb-6">
        <Pill className="w-12 h-12 text-primary" />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-foreground">Page not found</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-md">
        The medicine or page you're looking for doesn't exist or has been moved.
      </p>
      <Link href="/">
        <Button size="lg" className="font-semibold">
          Return to Home
        </Button>
      </Link>
    </div>
  );
}
