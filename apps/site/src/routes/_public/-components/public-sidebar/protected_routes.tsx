import { SidebarItem } from "@/components/sidebar/types";
import { Settings, User } from "lucide-react";

export const protected_routes = [
  { title: "Profile", href: "/profile", icon: User },
  { title: "Settings", href: "/settings", icon: Settings },
] satisfies SidebarItem[];
