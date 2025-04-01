import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
// Import buffer polyfill to help with ethers.js compatibility
import "./lib/buffer-polyfill";
// Import environment configuration early in the application startup
import "./lib/env-config";
// Import monitoring configuration (placeholder for Sentry/LogRocket integration)
import "./lib/monitoring";

createRoot(document.getElementById("root")!).render(<App />);
