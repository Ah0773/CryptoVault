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

/**
 * Simple function to try localStorage operations with fallbacks
 */
function safeLocalStorage(operation: 'get' | 'set', key: string, value?: string): string | null {
  try {
    if (operation === 'get') {
      return localStorage.getItem(key)
    } else if (operation === 'set' && value !== undefined) {
      localStorage.setItem(key, value)
      return value
    }
    return null
  } catch (e) {
    console.warn(`LocalStorage ${operation} operation failed:`, e)
    return null
  }
}

/**
 * Theme provider component that manages application theme state
 */
export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "moonvault-ui-theme",
  ...props
}: ThemeProviderProps) {
  // Initialize theme state from localStorage or default
  const [theme, setThemeState] = useState<Theme>(
    () => (safeLocalStorage('get', storageKey) as Theme) || defaultTheme
  )
  
  // Keep track of the actual applied theme (dark or light)
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark")

  // Set theme in localStorage and state
  const setTheme = (newTheme: Theme) => {
    safeLocalStorage('set', storageKey, newTheme)
    setThemeState(newTheme)
  }

  // Apply theme to document element
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const root = document.documentElement
    
    // Function to update theme based on current state
    const applyTheme = () => {
      // First, clean up existing classes
      root.classList.remove("light", "dark")
      
      // Determine effective theme
      let effectiveTheme: "dark" | "light"
      
      if (theme === "system") {
        effectiveTheme = mediaQuery.matches ? "dark" : "light"
      } else {
        effectiveTheme = theme as "dark" | "light"
      }
      
      // Apply theme class
      root.classList.add(effectiveTheme)
      
      // Update state
      setResolvedTheme(effectiveTheme)
      
      // Apply theme to document color scheme for system UI
      document.documentElement.style.colorScheme = effectiveTheme
    }
    
    // Initial application
    applyTheme()
    
    // Update when system preference changes (only matters for "system" theme)
    const handleMediaChange = () => {
      if (theme === "system") {
        applyTheme()
      }
    }
    
    // Add media query listener
    try {
      mediaQuery.addEventListener("change", handleMediaChange)
    } catch (err) {
      // Fallback for older browsers
      mediaQuery.addListener?.(handleMediaChange)
    }
    
    // Cleanup
    return () => {
      try {
        mediaQuery.removeEventListener("change", handleMediaChange)
      } catch (err) {
        // Fallback for older browsers
        mediaQuery.removeListener?.(handleMediaChange)
      }
    }
  }, [theme])

  // Context value
  const value = {
    theme,
    resolvedTheme,
    isDark: resolvedTheme === "dark",
    setTheme,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

/**
 * Hook to access the theme context
 */
export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
    
  return context
}