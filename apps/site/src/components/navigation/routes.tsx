import { Home, Store, User } from "lucide-react";

export const routes = [
  {
    title: "Home",
    href: "/",
    icon: Home,
    sublinks: undefined,
  },
  {
    title: "Profile",
    href: "/profile",
    icon: User,
    sublinks: undefined,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Store,
    sublinks: undefined,
  },
] as const;
