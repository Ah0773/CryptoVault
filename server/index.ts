import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import securityModule, { isProduction } from "./security"; 
import { configureStaticAssets } from "./cdn-config";
import path from "path";

const app = express();

// Apply security middleware
app.use(securityModule.helmet);  // Apply Helmet security headers
app.use(securityModule.cors);     // Apply CORS protection
app.use(securityModule.hpp());    // Prevent HTTP Parameter Pollution
app.use(securityModule.sanitizeRequestParams); // Sanitize request parameters
app.use(securityModule.securityHeaders); // Additional security headers

// Body parsing middleware
app.use(express.json({ limit: '10mb' })); // Limit JSON body size
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Configure static assets
const moduleUrl = new URL(import.meta.url);
const moduleDir = path.dirname(moduleUrl.pathname);
const publicDir = path.join(moduleDir, 'public');

// Always serve static files from the public directory
app.use(express.static(publicDir));

// In production, use the CDN config
if (isProduction) {
  configureStaticAssets(app, publicDir);
}

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  // Skip logging for static assets
  if (!path.startsWith("/api") && path.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$/)) {
    return next();
  }

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      
      // In production, only log errors or minimal information
      if (isProduction) {
        if (res.statusCode >= 400) {
          // Log errors with details
          if (capturedJsonResponse) {
            logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
          }
        } else {
          // Just log the API call without response details
          logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
        }
      } else if (capturedJsonResponse) {
        // In development, log full responses
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
