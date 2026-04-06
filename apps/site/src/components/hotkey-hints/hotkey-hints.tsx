import { cn } from "@/lib/utils";
import {
  formatForDisplay,
  getHotkeyManager,
  toHotkeyRegistrationView,
  type HotkeyRegistrationView,
} from "@tanstack/react-hotkeys";
import { Keyboard } from "lucide-react";
import { useEffect, useState } from "react";

interface HotkeyHintsProps {
  filter: (reg: HotkeyRegistrationView) => boolean;
  duration?: number;
  className?: string;
}

function readHints(filter: (reg: HotkeyRegistrationView) => boolean): HotkeyRegistrationView[] {
  const manager = getHotkeyManager();
  return Array.from(manager.registrations.state.values())
    .map(toHotkeyRegistrationView)
    .filter((reg) => reg.options.meta?.name && filter(reg));
}

export function HotkeyHints({ filter, duration = 6000, className }: HotkeyHintsProps) {
  const [hints, setHints] = useState<HotkeyRegistrationView[]>([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const manager = getHotkeyManager();
    setHints(readHints(filter));
    const sub = manager.registrations.subscribe(() => {
      queueMicrotask(() => setHints(readHints(filter)));
    });
    return () => sub.unsubscribe();
  }, [filter]);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible || hints.length === 0) return null;

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-3 rounded-lg border bg-muted/60 px-4 py-2 text-sm text-muted-foreground backdrop-blur-sm transition-opacity duration-500",
        className,
      )}>
      <Keyboard className="size-4 shrink-0" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {hints.map((reg) => (
          <span key={reg.id} className="flex items-center gap-1.5">
            <kbd className="inline-flex min-w-5 items-center justify-center rounded border bg-background px-1.5 py-0.5 font-mono text-xs font-medium shadow-sm">
              {formatForDisplay(reg.hotkey)}
            </kbd>
            <span>{reg.options.meta?.name}</span>
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="ml-1 shrink-0 rounded-sm p-0.5 opacity-60 hover:opacity-100">
        &times;
      </button>
    </div>
  );
}
