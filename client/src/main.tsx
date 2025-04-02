import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
// Import buffer polyfill to help with ethers.js compatibility
import "./lib/buffer-polyfill";
// Import environment configuration early in the application startup
import "./lib/env-config";
// Import monitoring configuration
import { setupGlobalErrorHandling } from "./lib/monitoring";
// Import performance monitoring for production builds
import performanceMonitor from "./lib/performance-monitor";
import productionConfig from "./lib/production-config";
const { isProduction } = productionConfig;

// Mark application initialization
if (typeof performance !== 'undefined' && performance.mark) {
  performance.mark('moonvault:app-start');
}

// Initialize performance monitoring
performanceMonitor.initPerformanceMonitoring();

// Set up global error handling
setupGlobalErrorHandling();

// Create and render the app
const rootElement = document.getElementById("root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<App />);
  
  // Mark application rendered
  if (typeof performance !== 'undefined' && performance.mark) {
    performance.mark('moonvault:app-rendered');
    performance.measure('moonvault:initial-render-time', 
      'moonvault:app-start', 
      'moonvault:app-rendered'
    );
  }
} else {
  console.error('Root element not found - app cannot mount!');
}
