"use client";

import React from "react";

export function WexkWordmark({ lightMode = false, large = false }: { lightMode?: boolean; large?: boolean }) {
  const width = large ? 240 : 112;
  const height = large ? 62 : 28;
  return (
    <div dir="ltr" className="inline-flex items-center justify-center select-none">
      <svg width={width} height={height} viewBox="0 0 280 68" fill="none">
        <defs>
          <linearGradient id="chromeMetal" x1="0" y1="10" x2="0" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={lightMode ? "#111111" : "#FFFFFF"} />
            <stop offset="48%" stopColor={lightMode ? "#333333" : "#D4D4D8"} />
            <stop offset="52%" stopColor={lightMode ? "#111111" : "#71717A"} />
            <stop offset="100%" stopColor={lightMode ? "#222222" : "#F4F4F5"} />
          </linearGradient>
          <linearGradient id="electricArc" x1="130" y1="54" x2="255" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D9BF0" />
            <stop offset="60%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#60A5FA" />
          </linearGradient>
          <filter id="blueRim" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#1D9BF0" floodOpacity="0.7" />
          </filter>
        </defs>

        {/* W */}
        <path d="M10 15H22L31 44L41 15H51L61 44L70 15H82L66 55H55L46 27L37 55H26L10 15Z" fill="url(#chromeMetal)" />
        {/* E */}
        <path d="M94 15H136V22.5H94V15ZM94 31.5H130V39H94V31.5ZM94 47.5H136V55H94V47.5Z" fill="url(#chromeMetal)" />
        {/* X */}
        <path d="M148 15H161.5L176 32L160 55H146.5L168.5 35L148 15Z" fill="url(#chromeMetal)" />
        <path d="M179 38L193 55H206.5L185.5 33.5L179 38Z" fill="url(#chromeMetal)" />
        {/* K */}
        <path d="M216 15H227.5V33L246 15H260L239.5 34.5L262 55H247.5L227.5 36.5V55H216V15Z" fill="url(#chromeMetal)" />
        {/* القوس الأزرق المعدني المتوهج */}
        <path
          filter="url(#blueRim)"
          d="M142 58C164 38 202 18 268 7C222 19 184 39 158 58H142Z"
          fill="url(#electricArc)"
        />
      </svg>
    </div>
  );
}

export function WexkEmblem3D({ size = 84 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-[24px] bg-gradient-to-b from-[#16181D] to-[#08090C] border border-white/15 shadow-[0_14px_40px_rgba(29,155,240,0.28),inset_0_1px_0_rgba(255,255,255,0.25)] flex items-center justify-center shrink-0 relative overflow-hidden"
    >
      <div className="absolute -bottom-3 -right-3 w-14 h-14 rounded-full bg-[#1D9BF0]/30 blur-md" />
      <svg width={size * 0.68} height={size * 0.68} viewBox="0 0 80 64" fill="none">
        <defs>
          <linearGradient id="iconMetal" x1="0" y1="10" x2="0" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#A1A1AA" />
            <stop offset="100%" stopColor="#F4F4F5" />
          </linearGradient>
          <linearGradient id="iconBlue" x1="42" y1="45" x2="72" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D9BF0" />
            <stop offset="100%" stopColor="#60A5FA" />
          </linearGradient>
        </defs>
        <path d="M8 15H19L28 42L37 15H46L55 42L64 15H74L59 53H49L41.5 29L34 53H24L8 15Z" fill="url(#iconMetal)" />
        <path d="M47 46L63 15H74L56 49L47 46Z" fill="url(#iconBlue)" />
      </svg>
    </div>
  );
}
