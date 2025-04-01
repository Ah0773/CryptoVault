import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
// Import buffer polyfill to help with ethers.js compatibility
import "./lib/buffer-polyfill";

createRoot(document.getElementById("root")!).render(<App />);
