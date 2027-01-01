"use client";

import React, { useState, useEffect } from "react";
import { Share2, Check } from "lucide-react";
import QRCode from "qrcode";

interface QrModalProps {
  userName: string;
  cleanHandle: string;
  appLang: "ar" | "en";
  lightMode?: boolean;
  cardBg?: string;
  onClose: () => void;
}

export function QrModal({ userName, cleanHandle, appLang, lightMode = false, onClose }: QrModalProps) {
  const isAr = appLang === "ar";
  const [sharedFeedback, setSharedFeedback] = useState(false);
  const [qrSvg, setQrSvg] = useState<string>("");

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const profileUrl = `${origin}/?u=${encodeURIComponent(cleanHandle || "builder")}`;

  useEffect(() => {
    QRCode.toString(
      profileUrl,
      {
        type: "svg",
        margin: 1,
        color: {
          dark: lightMode ? "#0F172A" : "#FFFFFF",
          light: "#00000000",
        },
      },
      (err, svg) => {
        if (!err && svg) setQrSvg(svg);
      }
    );
  }, [profileUrl, lightMode]);

  const handleShareProfile = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${userName} (@${cleanHandle}) | WEXK`,
          text: isAr ? "تواصل معي على منصة WEXK:" : "Connect with me on WEXK:",
          url: profileUrl,
        });
        return;
      }
    } catch {}

    try {
      await navigator.clipboard.writeText(profileUrl);
      setSharedFeedback(true);
      setTimeout(() => setSharedFeedback(false), 2500);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md wexk-surface border-t rounded-t-[28px] p-6 pb-8 space-y-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div onClick={onClose} className="w-12 h-1.5 bg-zinc-500/30 rounded-full mx-auto cursor-pointer" />

        <div className="space-y-1">
          <h3 className="text-lg font-bold">{userName}</h3>
          <p className="text-xs font-mono wexk-muted" dir="ltr">@{cleanHandle}</p>
        </div>

        {/* باركود QR حقيقي بنقاط بيضاء وخلفية شفافة */}
        <div
          className="w-52 h-52 mx-auto flex items-center justify-center [&>svg]:w-48 [&>svg]:h-48"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />

        {/* زر واحد عريض لمشاركة الملف الشخصي عبر نظام الهاتف */}
        <button
          type="button"
          onClick={handleShareProfile}
          className="w-full h-13 btn-primary text-sm flex items-center justify-center gap-2"
        >
          {sharedFeedback ? <Check strokeWidth={2} className="w-4 h-4" /> : <Share2 strokeWidth={1.8} className="w-4 h-4" />}
          <span>
            {sharedFeedback
              ? isAr
                ? "تم نسخ رابط الملف الشخصي"
                : "Profile Link Copied"
              : isAr
              ? "مشاركة الملف الشخصي"
              : "Share Profile"}
          </span>
        </button>
      </div>
    </div>
  );
}
