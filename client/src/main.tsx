import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./components/theme-provider";
import App from "./App";
import "./index.css";

// Apply dark theme to document early
const storedTheme = localStorage.getItem("moonvault-ui-theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
document.documentElement.classList.add(
  storedTheme === "dark" || (storedTheme !== "light" && prefersDark) ? "dark" : "light"
);

createRoot(document.getElementById("root")!).render(
  <ThemeProvider defaultTheme="dark" storageKey="moonvault-ui-theme">
    <App />
  </ThemeProvider>
);
