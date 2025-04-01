import { Moon, Sun } from "lucide-react"
import { useTheme } from "./theme-provider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  
  const handleToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light")
  }

  return (
    <div className="flex items-center space-x-2">
      <Sun className="h-[1rem] w-[1rem] text-yellow-500" />
      <Switch 
        id="theme-mode"
        checked={theme === "dark"}
        onCheckedChange={handleToggle}
        aria-label="Toggle dark mode"
      />
      <Moon className="h-[1rem] w-[1rem] text-slate-700 dark:text-slate-400" />
      <span className="sr-only">Toggle between dark and light mode</span>
    </div>
  )
}