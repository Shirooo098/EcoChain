import { useThemeContext } from "@/context/theme-context"
export type { Theme } from "@/context/theme-context"
export { ThemeProvider } from "@/context/theme-context"

export function useTheme() {
  return useThemeContext()
}

