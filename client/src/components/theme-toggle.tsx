import { Moon, Sun } from "lucide-react"
import { useTheme } from "./theme-provider"
import { Switch } from "@/components/ui/switch"

export function ThemeToggle() {
  const { theme, setTheme, isDark } = useTheme()
  
  const handleToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light")
  }

  return (
    <div className="flex items-center gap-1.5 relative">
      <Sun 
        className={`h-[1.1rem] w-[1.1rem] transition-all duration-300 ${
          isDark 
            ? 'text-yellow-400 opacity-50 scale-90' 
            : 'text-yellow-500 opacity-100 scale-100'
        }`} 
      />
      <Switch 
        id="theme-mode"
        checked={isDark}
        onCheckedChange={handleToggle}
        className="data-[state=checked]:bg-slate-700 dark:data-[state=checked]:bg-slate-600 shadow-md"
        aria-label="Toggle dark mode"
      />
      <Moon 
        className={`h-[1.1rem] w-[1.1rem] transition-all duration-300 ${
          isDark 
            ? 'text-blue-300 opacity-100 scale-100' 
            : 'text-slate-700 opacity-50 scale-90'
        }`} 
      />
      <span className="sr-only">Toggle between dark and light mode</span>
    </div>
  )
}