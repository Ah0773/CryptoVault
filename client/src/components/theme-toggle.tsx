import { Moon, Sun } from "lucide-react"
import { useTheme } from "./theme-provider"
import { Switch } from "@/components/ui/switch"
import { useCallback } from "react"

export function ThemeToggle() {
  const { theme, setTheme, isDark } = useTheme()
  
  // Use callback to memoize the handler function
  const handleToggle = useCallback((checked: boolean) => {
    setTheme(checked ? "dark" : "light")
  }, [setTheme])

  return (
    <div className="flex items-center gap-2 relative">
      {/* Sun icon */}
      <Sun 
        className={`h-[1.1rem] w-[1.1rem] transition-all duration-300 ease-in-out select-none ${
          isDark 
            ? 'text-yellow-400/70 opacity-50 scale-90 rotate-0' 
            : 'text-yellow-500 opacity-100 scale-110 rotate-12'
        }`} 
      />
      
      {/* Theme switch */}
      <Switch 
        id="theme-mode"
        checked={isDark}
        onCheckedChange={handleToggle}
        className="data-[state=checked]:bg-slate-700 dark:data-[state=checked]:bg-slate-600 shadow-md 
                  hover:shadow-lg transition-all duration-300 cursor-pointer"
        aria-label="Toggle dark mode"
      />
      
      {/* Moon icon */}
      <Moon 
        className={`h-[1.1rem] w-[1.1rem] transition-all duration-300 ease-in-out select-none ${
          isDark 
            ? 'text-blue-300 opacity-100 scale-110 rotate-12' 
            : 'text-slate-700/70 opacity-50 scale-90 rotate-0'
        }`} 
      />
      
      {/* Hidden text for screen readers */}
      <span className="sr-only">
        Toggle between dark and light mode. Current mode: {isDark ? 'Dark' : 'Light'}
      </span>
    </div>
  )
}