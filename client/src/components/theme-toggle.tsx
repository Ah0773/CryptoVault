import { Moon, Sun } from "lucide-react"
import { useTheme } from "./theme-provider"
import { Switch } from "@/components/ui/switch"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  
  const handleToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light")
  }

  return (
    <div className="flex items-center gap-1.5">
      <Sun className="h-[1rem] w-[1rem] text-yellow-500 transition-all" />
      <Switch 
        id="theme-mode"
        checked={theme === "dark"}
        onCheckedChange={handleToggle}
        className="data-[state=checked]:bg-slate-700"
        aria-label="Toggle dark mode"
      />
      <Moon className="h-[1rem] w-[1rem] text-slate-700 dark:text-blue-300 transition-all" />
      <span className="sr-only">Toggle between dark and light mode</span>
    </div>
  )
}