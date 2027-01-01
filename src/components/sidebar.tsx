"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, MessagesSquare, GraduationCap, Plus, ShieldCheck, Settings } from "lucide-react";
import { useCreate } from "@/components/app-shell";

export function Sidebar({ onOpenProfile }: { onOpenProfile?: () => void }) {
  const pathname = usePathname();
  const openCreate = useCreate();

  const navLinks = [
    { href: "/", label: "الرئيسية", icon: House },
    { href: "/rooms", label: "الغرف", icon: MessagesSquare },
    { href: "/academy", label: "الأكاديمية والمختبر", icon: GraduationCap },
  ];

  return (
    <aside className="sticky top-0 z-40 hidden h-screen w-[275px] flex-col border-l border-white/10 bg-[#0A0A0C] px-4 py-4 lg:flex">
      {/* Branding */}
      <Link href="/" className="mb-8 flex items-center gap-3 px-2">
        <img src="/logo.png" alt="WEXK" className="h-9 w-9 rounded-xl object-cover" />
        <span className="text-xl font-bold tracking-tight text-white">WEXK</span>
      </Link>

      {/* Profile Pill with sleek geometric user avatar opening User Profile screen */}
      <button 
        onClick={() => onOpenProfile?.()}
        className="mb-8 flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] p-1.5 pr-4 transition-colors hover:bg-white/[0.06] text-right group"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/30 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 text-blue-400 group-hover:scale-105 transition-transform">
          <div className="relative h-4 w-4 rounded-sm rotate-45 border-2 border-blue-400 flex items-center justify-center">
            <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
          </div>
        </div>
        <div className="flex flex-col text-right flex-1">
          <span className="text-sm font-medium text-white flex items-center gap-1">
            وليد <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
          </span>
          <span className="text-[11px] text-blue-400">@waleed</span>
        </div>
        <Settings className="h-4 w-4 text-white/40 ml-2 group-hover:text-white transition-colors" />
      </button>

      {/* Navigation */}
      <nav className="flex flex-col gap-2">
        {navLinks.map((link) => {
          const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-4 rounded-2xl px-4 py-3.5 text-lg transition-colors ${
                active 
                  ? "font-bold text-white bg-white/[0.05]" 
                  : "text-white/60 hover:bg-white/[0.03] hover:text-white"
              }`}
            >
              <Icon className="h-6 w-6" strokeWidth={active ? 2.5 : 2} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Action Button */}
      <button
        onClick={() => openCreate()}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#2563eb] py-4 text-lg font-bold text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <Plus className="h-5 w-5" strokeWidth={3} />
        <span>نشر جديد</span>
      </button>

      <div className="mt-auto">
      </div>
    </aside>
  );
}


