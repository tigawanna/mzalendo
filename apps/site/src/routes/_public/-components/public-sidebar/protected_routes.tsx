import { SidebarItem } from "@/components/sidebar/types";
import { MessageSquarePlusIcon, Settings, ShieldCheckIcon, User } from "lucide-react";

export const protected_routes = [
  { title: "Profile", href: "/profile", icon: User },
  { title: "My Suggestions", href: "/suggestions", icon: MessageSquarePlusIcon },
  { title: "Settings", href: "/settings", icon: Settings },
] satisfies SidebarItem[];

export const moderator_routes = [
  { title: "Moderation Queue", href: "/moderation/suggestions", icon: ShieldCheckIcon },
] satisfies SidebarItem[];
