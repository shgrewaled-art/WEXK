"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, MessagesSquare, GraduationCap, Plus } from "lucide-react";
import { useCreate } from "@/components/app-shell";

export function BottomNav() {
  const pathname = usePathname();
  const openCreate = useCreate();

  const tabs = [
    { href: "/", label: "الرئيسية", icon: House },
    { href: "/rooms", label: "الغرف", icon: MessagesSquare },
    { href: "/academy", label: "الأكاديمية", icon: GraduationCap },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:hidden">
      <nav className="relative flex h-16 items-center justify-around rounded-[24px] border border-white/10 bg-[#0A0A0C]/80 px-4 shadow-2xl backdrop-blur-xl">
        {tabs.slice(0, 1).map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center gap-1 transition-colors ${
                active ? "text-white" : "text-white/50"
              }`}
            >
              <Icon className="h-6 w-6" strokeWidth={active ? 2.5 : 2} />
              <span className="text-[10px] font-bold">{tab.label}</span>
            </Link>
          );
        })}

        {/* Center Action Button */}
        <div className="relative -top-6">
          <button
            onClick={() => openCreate()}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-[0_0_25px_rgba(37,99,235,0.7)] ring-4 ring-[#0A0A0C] transition-transform active:scale-90"
          >
            <Plus className="h-7 w-7" strokeWidth={3} />
          </button>
        </div>

        {tabs.slice(1).map((tab) => {
          const active = pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center gap-1 transition-colors ${
                active ? "text-white" : "text-white/50"
              }`}
            >
              <Icon className="h-6 w-6" strokeWidth={active ? 2.5 : 2} />
              <span className="text-[10px] font-bold">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}


