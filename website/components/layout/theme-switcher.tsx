"use client"

import { useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { Monitor, Sun, Moon } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

const OPTIONS = [
  { value: "system", icon: Monitor, label: "Системная" },
  { value: "light", icon: Sun, label: "Светлая" },
  { value: "dark", icon: Moon, label: "Тёмная" },
] as const

const noSubscription = () => () => {}

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  // Theme is unknown on the server, so active state is only shown after hydration.
  const mounted = useSyncExternalStore(noSubscription, () => true, () => false)

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-(--outline) bg-(--card) p-0.5 w-fit h-9">
      {OPTIONS.map(({ value, icon: Icon, label }) => {
        const isActive = mounted && theme === value
        return (
          <button
            key={value}
            onClick={() => setTheme(value)}
            className={cn(
              "group relative flex size-8 items-center justify-center rounded-full transition-all duration-200 outline-none cursor-pointer",
              isActive ? "bg-(--on-bg-high) shadow-sm" : "hover:bg-(--state-hover)"
            )}
          >
            <Icon
              className={cn(
                "size-4! transition-colors",
                isActive
                  ? "[&_path]:fill-(--bg)"
                  : "[&_path]:fill-(--on-bg-low) group-hover:[&_path]:fill-(--on-bg-high)"
              )}
            />
            <span className="sr-only">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
