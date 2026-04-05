import { SidebarItem } from "@/components/sidebar/types";
import { Home, List, MapIcon } from "lucide-react";

export const public_routes = [
  { title: "Home", href: "/", icon: Home },
  { title: "Wards", href: "/wards", icon: List },
  { title: "Map", href: "/wards/map", icon: MapIcon },
] satisfies SidebarItem[];
