"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/**
 * ThemeSync is a utility component that synchronizes the theme state
 * with the database configuration after login or initial load.
 */
export function ThemeSync() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [hasSynced, setHasSynced] = useState(false);

  useEffect(() => {
    // Only perform the initial sync once
    if (hasSynced) return;

    const syncThemeWithDatabase = async () => {
      try {
        const response = await fetch("/api/settings/theme");
        if (response.ok) {
          const data = await response.json();
          const dbTheme = data.theme;

          // If the database theme is different from the current resolved theme, sync it.
          // We use resolvedTheme to handle 'system' correctly.
          if (dbTheme && dbTheme !== resolvedTheme) {
            setTheme(dbTheme);
          }
          setHasSynced(true);
        }
      } catch (error) {
        console.error("Failed to sync theme with database:", error);
      }
    };

    syncThemeWithDatabase();
  }, [setTheme, resolvedTheme, hasSynced]);

  return null; // This component doesn't render anything
}
