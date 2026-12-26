"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";
import { FaMoon, FaSun } from "react-icons/fa";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={isDark}
        disabled={!mounted}
        onCheckedChange={toggleTheme}
        aria-label="Alternar tema claro/escuro"
        className="bg-muted-foreground data-[state=checked]:bg-blue-600 relative w-[60px] h-[32px] rounded-full transition"
      >
        <span className="absolute left-1 top-1 text-yellow-400 dark:text-gray-200">
          <FaSun className="w-4 h-4" />
        </span>
        <span className="absolute right-1 top-1 text-gray-400 dark:text-blue-300">
          <FaMoon className="w-4 h-4" />
        </span>
      </Switch>
    </div>
  );
}
