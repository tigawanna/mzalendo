import { viewerqueryOptions } from "@/data-access-layer/auth/viewer";
import { useTheme } from "@/lib/tanstack/router/use-theme";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LayoutDashboard, LogIn, Moon, Sun } from "lucide-react";

export function PublicSidebarFooter() {
  const { theme, updateTheme } = useTheme();
  const { state, isMobile } = useSidebar();
  const { data } = useQuery(viewerqueryOptions);
  const isAuthenticated = Boolean(data?.data?.user);
  const showLabel = state === "expanded" || isMobile;

  function toggleTheme() {
    const newTheme = theme === "light" ? "dark" : "light";
    if (typeof document !== "undefined" && "startViewTransition" in document) {
      try {
        (
          document as unknown as { startViewTransition: (cb: () => void) => void }
        ).startViewTransition(() => updateTheme(newTheme));
        return;
      } catch {
        /* fallback below */
      }
    }
    updateTheme(newTheme);
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton onClick={toggleTheme}>
          {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
          {showLabel && <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>}
        </SidebarMenuButton>
      </SidebarMenuItem>

      <SidebarMenuItem>
        <SidebarMenuButton asChild>
          {isAuthenticated ? (
            <Link to="/dashboard">
              <LayoutDashboard className="size-4" />
              {showLabel && <span>Dashboard</span>}
            </Link>
          ) : (
            <Link to="/auth" search={{ returnTo: "/" }}>
              <LogIn className="size-4" />
              {showLabel && <span>Sign in</span>}
            </Link>
          )}
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
