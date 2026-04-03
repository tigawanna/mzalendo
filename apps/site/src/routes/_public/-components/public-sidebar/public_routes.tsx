import { SidebarItem } from "@/components/sidebar/types";
import { Home, List } from "lucide-react";

export const public_routes = [
  { title: "Home", href: "/", icon: Home },
  { title: "Wards", href: "/wards", icon: List },
] satisfies SidebarItem[];
