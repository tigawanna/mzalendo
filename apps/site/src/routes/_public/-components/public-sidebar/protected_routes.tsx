import { SidebarItem } from "@/components/sidebar/types";
import { MapPinIcon, MessageSquarePlusIcon, Settings, ShieldCheckIcon, User } from "lucide-react";

export const protected_routes = [
  { title: "Profile", href: "/profile", icon: User },
  { title: "My Suggestions", href: "/suggestions", icon: MessageSquarePlusIcon },
  { title: "Ward Suggestions", href: "/suggestions/wards", icon: MapPinIcon },
  { title: "Settings", href: "/settings", icon: Settings },
] satisfies SidebarItem[];

export const moderator_routes = [
  { title: "Moderation Queue", href: "/moderation/suggestions", icon: ShieldCheckIcon },
  { title: "Ward Suggestions", href: "/moderation/ward-suggestions", icon: MapPinIcon },
] satisfies SidebarItem[];
