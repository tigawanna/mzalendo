import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Link } from "@tanstack/react-router";
import { UtensilsCrossed } from "lucide-react";

export function DashboardSidebarHeader() {
  const { state, setOpenMobile, isMobile } = useSidebar();

  return (
    <div
      className="flex flex-col gap-3"
      onClick={() => {
        setOpenMobile(false);
      }}
    >
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" asChild>
            <Link to="/" className="hover:bg-base-300 cursor-pointer rounded-sm">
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
    </div>
  );
}
