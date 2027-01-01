"use client";

import { createContext, useContext, useState } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { CreateSheet } from "@/components/create-sheet";
import { InstallBar } from "@/components/install-bar";
import { PwaRegister } from "@/components/pwa-register";
import { Sidebar } from "@/components/sidebar";
import { SmartRadar } from "@/components/smart-radar";
import { type DraftKind } from "@/components/providers";
import { Search, Bell } from "lucide-react";

const CreateContext = createContext<(kind?: DraftKind) => void>(() => {});

export function useCreate() {
  return useContext(CreateContext);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [createKind, setCreateKind] = useState<DraftKind | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  function openCreate(kind?: DraftKind) {
    setCreateKind(kind ?? null);
    setCreateOpen(true);
  }

  return (
    <CreateContext.Provider value={openCreate}>
      <div className="relative min-h-dvh bg-[#0A0A0C] text-white">
        <PwaRegister />
        
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#0A0A0C]/80 px-4 backdrop-blur-xl lg:hidden">
          {/* Sleek default geometric user icon/avatar opening Profile screen */}
          <button 
            onClick={() => setProfileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/30 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 text-blue-400 hover:scale-105 transition-transform"
            title="الملف الشخصي"
          >
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-1 rounded-full bg-blue-500/20 blur-sm" />
              <div className="relative h-4 w-4 rounded-sm rotate-45 border-2 border-blue-400 flex items-center justify-center">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              </div>
            </div>
          </button>

          {/* Sleek default geometric user icon/avatar opening Profile screen */}
          <button 
            onClick={() => setProfileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/30 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 text-blue-400 hover:scale-105 transition-transform"
            title="الملف الشخصي"
          >
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-1 rounded-full bg-blue-500/20 blur-sm" />
              <div className="relative h-4 w-4 rounded-sm rotate-45 border-2 border-blue-400 flex items-center justify-center">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              </div>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5">
              <Search className="h-5 w-5 text-white/70" />
            </button>
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5">
              <Bell className="h-5 w-5 text-white/70" />
            </button>
          </div>
          
          <img src="/logo.png" alt="WEXK" className="h-9 w-9 rounded-xl object-cover" />
          
          <div className="h-9 w-9 overflow-hidden rounded-full border border-white/10 bg-white/5">
            <img 
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&h=80&fit=crop" 
              alt="Avatar" 
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* Desktop Layout Container */}
        <div className="mx-auto flex max-w-7xl justify-center">
          {/* Right Column (Sidebar) */}
          <Sidebar />

          {/* Center Column (Main) */}
          <main className="min-h-screen w-full max-w-[600px] border-x border-white/10">
            {children}
          </main>

          {/* Left Column (Smart Radar) */}
          <SmartRadar />
        </div>

        <BottomNav />
        <InstallBar hidden={createOpen} />
        <CreateSheet open={createOpen} initialKind={createKind} onClose={() => setCreateOpen(false)} />
      </div>
    </CreateContext.Provider>
  );
}

