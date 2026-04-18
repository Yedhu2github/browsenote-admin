"use client"
 
import * as React from "react"
import { Moon, Sun, Loader2 } from "lucide-react"
import { useTheme } from "next-themes"
 
import { Button } from "@/components/ui/button"
 
export function ModeToggle() {
  const { theme, setTheme } = useTheme()
  const [isSyncing, setIsSyncing] = React.useState(false)
 
  const toggleTheme = async () => {
    const nextTheme = theme === "light" ? "dark" : "light"
    setIsSyncing(true)
    
    try {
      // Optimistic update
      setTheme(nextTheme)

      // Persist to database
      const response = await fetch("/api/settings/theme", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextTheme }),
      });

      if (!response.ok) {
        throw new Error("Failed to sync theme with database")
      }
    } catch (error) {
      console.error("Theme sync error:", error)
      // Revert if database update fails
      setTheme(theme || "dark")
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      disabled={isSyncing}
      className="relative"
    >
      {isSyncing ? (
        <Loader2 className="h-[1.2rem] w-[1.2rem] animate-spin" />
      ) : (
        <>
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </>
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
