import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Link } from "wouter";
import { AlertCircle, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container flex items-center justify-center min-h-[80vh]">
      <Card className="w-full max-w-md border-primary/20 shadow-lg">
        <CardContent className="pt-6 pb-4">
          <div className="flex items-center justify-center mb-6">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <AlertCircle className="h-10 w-10 text-primary" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-center mb-2">404</h1>
          <h2 className="text-xl font-semibold text-center mb-4">Page Not Found</h2>

          <p className="text-center text-muted-foreground mb-4">
            The page you're looking for doesn't exist or has been moved.
          </p>
          
          <div className="w-full h-2 bg-gradient-to-r from-primary/60 via-primary to-primary/60 rounded-full my-6"></div>
          
          <div className="flex justify-center space-x-4">
            <Button asChild variant="outline" className="flex items-center gap-2">
              <Link href="/">
                <Home className="h-4 w-4" />
                Home
              </Link>
            </Button>
            <Button asChild className="flex items-center gap-2">
              <a onClick={() => window.history.back()}>
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </a>
            </Button>
          </div>
        </CardContent>
        <CardFooter className="bg-primary/5 py-3 text-center justify-center text-sm text-muted-foreground">
          MoonVault NFT Platform
        </CardFooter>
      </Card>
    </div>
  );
}
