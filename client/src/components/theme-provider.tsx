import { createContext, useContext, useEffect, useState } from "react"

type Theme = "dark" | "light" | "system"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: "dark" | "light"
  isDark: boolean
}

const initialState: ThemeProviderState = {
  theme: "dark",
  setTheme: () => null,
  resolvedTheme: "dark",
  isDark: true
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "dark", // Change default to dark mode
  storageKey = "moonvault-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => {
      try {
        return (localStorage.getItem(storageKey) as Theme) || defaultTheme
      } catch (e) {
        console.warn("Failed to access localStorage for theme preference:", e)
        return defaultTheme
      }
    }
  )
  
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark")

  useEffect(() => {
    const root = window.document.documentElement
    
    // Remove both themes first
    root.classList.remove("light", "dark")
    
    try {
      // Determine which theme to use
      let effectiveTheme: "dark" | "light"
      
      if (theme === "system") {
        // Check system preference
        effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)")
          .matches
          ? "dark"
          : "light"
      } else {
        effectiveTheme = theme as "dark" | "light"
      }
      
      // Update resolved theme state 
      setResolvedTheme(effectiveTheme)
      
      // Apply the theme class
      root.classList.add(effectiveTheme)
      
      // Add smooth transition for background and text color changes
      if (!root.style.getPropertyValue('--theme-transition')) {
        root.style.setProperty(
          '--theme-transition', 
          'background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease'
        )
        root.style.transition = 'var(--theme-transition)'
      }
    } catch (e) {
      console.error("Error applying theme:", e)
      // Fallback to dark theme in case of error
      root.classList.add("dark")
      setResolvedTheme("dark")
    }
  }, [theme])

  const value = {
    theme,
    resolvedTheme,
    isDark: resolvedTheme === "dark",
    setTheme: (theme: Theme) => {
      try {
        localStorage.setItem(storageKey, theme)
      } catch (e) {
        console.warn("Failed to save theme preference to localStorage:", e)
      }
      setTheme(theme)
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
    
  return context
}