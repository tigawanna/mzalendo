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
import { TSRBreadCrumbs } from "@/lib/tanstack/router/TSRBreadCrumbs";
import { Outlet } from "@tanstack/react-router";
import { PublicSidebarFooter } from "./PublicSidebarFooter";
import { PublicSidebarHeader } from "./PublicSidebarHeader";

interface PublicLayoutProps {
  sidebarRoutes: SidebarItem[];
  sidebarLabel: string;
}

export function PublicLayout({ sidebarRoutes, sidebarLabel }: PublicLayoutProps) {
  return (
    <SidebarProvider defaultOpen={false}>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <PublicSidebarHeader />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="bg-base-300 h-full">
            <SidebarGroupLabel className="text-sm font-semibold tracking-wide">
              {sidebarLabel}
            </SidebarGroupLabel>
            <SidebarLinks links={sidebarRoutes} />
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="gap-3">
          <PublicSidebarFooter />
          <div className="h-1" />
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
        <div className="mx-auto flex h-full min-h-screen min-w-0 w-full flex-col items-center justify-center overflow-hidden p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
