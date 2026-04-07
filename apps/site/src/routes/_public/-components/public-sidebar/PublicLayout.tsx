import { SidebarLinks } from "@/components/sidebar/SidebarLinks";
import { SidebarItem } from "@/components/sidebar/types";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { viewerqueryOptions } from "@/data-access-layer/auth/viewer";
import { TSRBreadCrumbs } from "@/lib/tanstack/router/TSRBreadCrumbs";
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "@tanstack/react-router";
import { PublicSidebarFooter } from "./PublicSidebarFooter";
import { PublicSidebarHeader } from "./PublicSidebarHeader";

interface PublicLayoutProps {
  sidebarRoutes: SidebarItem[];
  sidebarLabel: string;
  protectedRoutes: SidebarItem[];
  protectedLabel: string;
  moderatorRoutes?: SidebarItem[];
  moderatorLabel?: string;
}

export function PublicLayout({
  sidebarRoutes,
  sidebarLabel,
  protectedRoutes,
  protectedLabel,
  moderatorRoutes = [],
  moderatorLabel = "Moderation",
}: PublicLayoutProps) {
  const { data } = useQuery(viewerqueryOptions);
  const viewer = data?.data;
  const isAuthenticated = Boolean(viewer?.user);
  const isModerator =
    viewer?.user?.role === "admin" || viewer?.user?.role === "moderator";

  return (
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <PublicSidebarHeader />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="bg-base-300">
            <SidebarGroupLabel className="text-sm font-semibold tracking-wide">
              {sidebarLabel}
            </SidebarGroupLabel>
            <SidebarLinks links={sidebarRoutes} />
          </SidebarGroup>

          {isAuthenticated && protectedRoutes.length > 0 && (
            <SidebarGroup className="bg-base-300">
              <SidebarGroupLabel className="text-sm font-semibold tracking-wide">
                {protectedLabel}
              </SidebarGroupLabel>
              <SidebarLinks links={protectedRoutes} />
            </SidebarGroup>
          )}

          {isAuthenticated && isModerator && moderatorRoutes.length > 0 && (
            <SidebarGroup className="bg-base-300">
              <SidebarGroupLabel className="text-sm font-semibold tracking-wide">
                {moderatorLabel}
              </SidebarGroupLabel>
              <SidebarLinks links={moderatorRoutes} />
            </SidebarGroup>
          )}
        </SidebarContent>
        <SidebarFooter className="pb-3">
          <PublicSidebarFooter />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="bg-base-100 sticky top-0 z-30 flex h-16 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <TSRBreadCrumbs />
          </div>
        </header>
        <div className="flex min-h-0 max-h-[90vh] min-w-0 w-full flex-col items-center overflow-hidden">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
