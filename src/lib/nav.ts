import { GraduationCap, House, MessagesSquare, UserRound, type LucideIcon } from "lucide-react";

export type TabKey = "plaza" | "rooms" | "academy" | "profile";

export type TabItem = {
  href: string;
  key: TabKey;
  icon: LucideIcon;
};

export const tabs: TabItem[] = [
  { href: "/", key: "plaza", icon: House },
  { href: "/rooms", key: "rooms", icon: MessagesSquare },
  { href: "/academy", key: "academy", icon: GraduationCap },
  { href: "/profile", key: "profile", icon: UserRound },
];
