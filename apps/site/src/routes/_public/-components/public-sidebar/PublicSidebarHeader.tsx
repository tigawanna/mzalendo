import {
  SidebarMenuButton,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Link } from "@tanstack/react-router";
import { UtensilsCrossed } from "lucide-react";

export function PublicSidebarHeader() {
  const { state, setOpenMobile, isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" asChild onClick={() => setOpenMobile(false)}>
          <Link
            to="/"
            className="hover:bg-base-300 cursor-pointer rounded-sm"
          >
            <UtensilsCrossed className="text-primary size-5" />
            {(state === "expanded" || isMobile) && (
              <span className="font-serif text-xl tracking-tight">
                mzalendo<span className="text-primary">.</span>
              </span>
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
