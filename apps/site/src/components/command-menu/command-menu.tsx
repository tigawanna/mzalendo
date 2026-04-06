import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { useTheme } from "@/lib/tanstack/router/use-theme";
import { useHotkey } from "@tanstack/react-hotkeys";
import { useNavigate } from "@tanstack/react-router";
import { Home, List, MapIcon, Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { title: "Home", href: "/", icon: Home },
  { title: "Wards", href: "/wards", icon: List },
  { title: "Map", href: "/wards/map", icon: MapIcon },
] as const;

const THEME_ITEMS = [
  { title: "Light", value: "light", icon: Sun },
  { title: "Dark", value: "dark", icon: Moon },
  { title: "System", value: "system", icon: Monitor },
] as const;

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { updateTheme } = useTheme();

  useHotkey("Mod+K", () => setOpen((prev) => !prev), {
    preventDefault: true,
    meta: { name: "Command menu", description: "Toggle the global command palette" },
  });

  function handleNavigation(href: string) {
    setOpen(false);
    navigate({ to: href });
  }

  function handleThemeChange(value: string) {
    setOpen(false);
    updateTheme(value);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen} showCloseButton={false}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Navigation">
          {NAV_ITEMS.map((item) => (
            <CommandItem key={item.href} onSelect={() => handleNavigation(item.href)}>
              <item.icon className="size-4" />
              <span>{item.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Theme">
          {THEME_ITEMS.map((item) => (
            <CommandItem key={item.value} onSelect={() => handleThemeChange(item.value)}>
              <item.icon className="size-4" />
              <span>{item.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>

      <div className="border-t px-3 py-2 text-xs text-muted-foreground flex items-center gap-2">
        <CommandShortcut>Esc</CommandShortcut>
        <span>to close</span>
      </div>
    </CommandDialog>
  );
}
