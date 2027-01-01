import {
  BookOpen,
  ClipboardList,
  Heart,
  Home,
  LayoutDashboard,
  MessageCircle,
  Settings,
  User,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavIconName =
  | "home"
  | "chat"
  | "user"
  | "dashboard"
  | "book"
  | "users"
  | "clipboard"
  | "settings"
  | "heart";

const icons: Record<NavIconName, LucideIcon> = {
  home: Home,
  chat: MessageCircle,
  user: User,
  dashboard: LayoutDashboard,
  book: BookOpen,
  users: Users,
  clipboard: ClipboardList,
  settings: Settings,
  heart: Heart,
};

export interface NavItem {
  href: string;
  label: string;
  icon: NavIconName;
}

export const APP_NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Hoy", icon: "home" },
  { href: "/chat", label: "Chat", icon: "chat" },
  { href: "/perfil-privado", label: "Perfil", icon: "user" },
];

export function NavIcon({
  name,
  className,
}: {
  name: NavIconName;
  className?: string;
}) {
  const Icon = icons[name];
  return <Icon className={className} aria-hidden="true" />;
}
