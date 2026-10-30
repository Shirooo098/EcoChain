import React from "react"
import { Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useThemeContext } from "@/context/theme-context"

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useThemeContext()

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? (
        <Sun className="h-5 w-5 text-yellow-400 transition-all" />
      ) : (
        <Moon className="h-5 w-5 text-foreground transition-all" />
      )}
    </Button>
  )
}
