import { SidebarItem } from "@/components/sidebar/types";
import { Home, List, Map } from "lucide-react";

export const public_routes = [
  { title: "Home", href: "/", icon: Home },
  { title: "Wards", href: "/wards", icon: List },
  { title: "Wards Map", href: "/wards/map", icon: Map },
] satisfies SidebarItem[];
