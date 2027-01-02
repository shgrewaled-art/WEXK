"use client";

import React, { useState, useEffect } from "react";
import { Download, X, Share } from "lucide-react";

export function InstallAppBanner({ lang = "ar" }: { lang?: "ar" | "en" }) {
  const isAr = lang === "ar";
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    if (isStandalone) return;

    const dismissed = sessionStorage.getItem("wexk_install_dismissed");
    if (dismissed) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(iosDevice);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    const fallbackTimer = setTimeout(() => setShowBanner(true), 2200);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      clearTimeout(fallbackTimer);
    };
  }, []);

  if (!showBanner) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setShowBanner(false);
    }
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="fixed top-3 inset-x-3 z-50 max-w-md mx-auto p-3 rounded-2xl bg-[#0C101A]/95 backdrop-blur-xl border border-[#0070F3]/40 shadow-[0_12px_40px_rgba(0,112,243,0.28)] flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        {/* أيقونة التطبيق مقصوصة ومكبرة لتملأ الحواف تماماً بدون أي فراغ أسود */}
        <div className="w-11 h-11 rounded-[14px] overflow-hidden shrink-0 border border-white/15 bg-[#06080D]">
          <img
            src="/icon-512.png"
            alt="WEXK App"
            className="w-full h-full object-cover scale-[1.32]"
          />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-extrabold text-white truncate">
            {isAr ? "ثبّت تطبيق WEXK على هاتفك" : "Install WEXK App"}
          </div>
          <p className="text-[11px] text-zinc-400 truncate">
            {isIOS
              ? isAr
                ? "اضغط مشاركة ثم (إضافة إلى الشاشة الرئيسية)"
                : "Tap Share then (Add to Home Screen)"
              : isAr
              ? "يعمل بملء الشاشة وبدون إنترنت"
              : "Full-screen & Offline-ready"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {isIOS ? (
          <span className="px-3 py-1.5 rounded-full bg-[#0070F3]/20 text-[#38BDF8] text-[11px] font-bold flex items-center gap-1">
            <Share className="w-3.5 h-3.5" />
            <span>iOS</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3.5 py-2 rounded-full bg-[#0070F3] hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isAr ? "تثبيت" : "Install"}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem("wexk_install_dismissed", "1");
            setShowBanner(false);
          }}
          className="p-1.5 rounded-full text-zinc-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
