"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Settings, CheckCircle2, RotateCw, Copy, Check, Plus,
  ShieldCheck, Sparkles, Wifi, Eye, EyeOff, LogOut, X, Crown
} from "lucide-react";
import { SYRIAN_LOCATIONS } from "./CosmicAuth";
import { ExecutionPost } from "./HomeRadar";

interface ProfilePageProps {
  lang: "ar" | "en";
  setLang: (l: "ar" | "en") => void;
  userName: string;
  setUserName: (n: string) => void;
  userHandle: string;
  userCity: string;
  setUserCity: (c: string) => void;
  isFounder: boolean;
  userSkills: string[];
  setUserSkills: (s: string[]) => void;
  focusHours: number;
  shippedCount: number;
  inPersonVerifications: number;
  onSimulateQRScan: () => void;
  dailyActivity: number[];
  posts: ExecutionPost[];
  ultraLite: boolean;
  setUltraLite: (v: boolean) => void;
  radarPrivacy: "public" | "verified" | "ghost";
  setRadarPrivacy: (v: "public" | "verified" | "ghost") => void;
  aiContextGoal: string;
  setAiContextGoal: (g: string) => void;
  onOpenCommandModal: () => void;
  onLogout: () => void;
}

export function ProfilePage({
  lang,
  setLang,
  userName,
  setUserName,
  userHandle,
  userCity,
  setUserCity,
  isFounder,
  userSkills,
  setUserSkills,
  focusHours,
  shippedCount,
  inPersonVerifications,
  onSimulateQRScan,
  dailyActivity,
  posts,
  ultraLite,
  setUltraLite,
  radarPrivacy,
  setRadarPrivacy,
  aiContextGoal,
  setAiContextGoal,
  onOpenCommandModal,
  onLogout,
}: ProfilePageProps) {
  const isAr = lang === "ar";
  const [cardFlipped, setCardFlipped] = useState(false);
  const [copiedCV, setCopiedCV] = useState(false);
  const [activeTab, setActiveTab] = useState<"projects" | "contributions" | "sessions">("projects");
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [addingSkill, setAddingSkill] = useState(false);

  const isInPersonVerified = isFounder || inPersonVerifications >= 2;
  const trustScore = Math.min(100, 88 + shippedCount * 2 + inPersonVerifications * 3);
  const liveCVUrl = `https://workers.dev{userHandle}`;

  const myPosts = posts.filter((p) => p.handle === userHandle);

  const handleCopyCV = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(liveCVUrl);
    setCopiedCV(true);
    setTimeout(() => setCopiedCV(false), 2000);
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="px-4 pt-3 pb-28 space-y-4">
      {/* شريط علوي نحيف مع أيقونة الإعدادات الذكية */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-zinc-400">
          {isAr ? "بطاقة إثبات القيمة • Proof of Work" : "Proof-of-Work Dossier"}
        </span>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="p-2 rounded-full wexk-surface text-zinc-200 hover:text-white transition"
          title={isAr ? "لوحة التحكم في مساحة العمل" : "Workspace Control"}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* بطاقة العضوية الهولوغرامية ثلاثية الأبعاد القابلة للقلب (3D Titanium Flip Card) */}
      <div
        onClick={() => setCardFlipped(!cardFlipped)}
        className="cursor-pointer rounded-3xl p-5 relative overflow-hidden border border-white/15 bg-gradient-to-br from-[#131926] via-[#0B0F19] to-[#081224] shadow-[0_20px_50px_rgba(0,112,243,0.2)] transition-transform active:scale-[0.99]"
      >
        {/* انعكاس معدني هولوغرامي */}
        <div className="absolute -top-20 -left-20 w-52 h-52 rounded-full bg-[#0070F3]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-52 h-52 rounded-full bg-[#10B981]/15 blur-3xl pointer-events-none" />

        {!cardFlipped ? (
          /* الوجه الأمامي للبطاقة */
          <div className="space-y-4 relative z-10">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-white/20 shrink-0 bg-[#06080D]">
                  <img src="/icon-512.png" alt="WEXK" className="w-full h-full object-cover scale-[1.32]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-extrabold text-white truncate">{userName}</span>
                    {isFounder && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-extrabold">
                        <Crown className="w-3 h-3" />
                        <span>{isAr ? "المؤسس" : "Founder"}</span>
                      </span>
                    )}
                    {isInPersonVerified && (
                      <span className="inline-flex items-center gap-0.5 text-[#0070F3]" title={isAr ? "موثق واقعياً" : "In-Person Verified"}>
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono wexk-muted truncate" dir="ltr">
                    {userHandle} • {userCity}
                  </div>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-zinc-300 flex items-center gap-1 shrink-0">
                <RotateCw className="w-3 h-3 text-[#38BDF8]" />
                <span>{isAr ? "اقلب لـ QR" : "Flip QR"}</span>
              </span>
            </div>

            {/* 3 أرقام سيادية دقيقة */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
              <div className="p-2 rounded-2xl bg-black/35">
                <div className="text-sm font-mono font-extrabold text-[#10B981]">{focusHours}h</div>
                <div className="text-[10px] wexk-muted">{isAr ? "ساعات تركيز" : "Focus"}</div>
              </div>
              <div className="p-2 rounded-2xl bg-black/35">
                <div className="text-sm font-mono font-extrabold text-white">{shippedCount}</div>
                <div className="text-[10px] wexk-muted">{isAr ? "مشاريع منجزة" : "Shipped"}</div>
              </div>
              <div className="p-2 rounded-2xl bg-black/35">
                <div className="text-sm font-mono font-extrabold text-[#38BDF8]">{trustScore}%</div>
                <div className="text-[10px] wexk-muted">{isAr ? "الموثوقية" : "Trust"}</div>
              </div>
            </div>
          </div>
        ) : (
          /* الوجه الخلفي للبطاقة: QR المضيء + رابط السيرة الحية */
          <div className="flex flex-col items-center text-center space-y-3 relative z-10 py-1">
            <div className="p-2.5 rounded-2xl bg-white shadow-[0_0_25px_rgba(0,112,243,0.4)]">
              <QRCodeSVG value={liveCVUrl} size={108} bgColor="#FFFFFF" fgColor="#06080D" />
            </div>

            <div className="text-[11px] text-zinc-300 font-semibold">
              {isAr
                ? `توثيق الواقع: ${inPersonVerifications}/2 لقاءات موثقة`
                : `In-Person Verifications: ${inPersonVerifications}/2`}
            </div>

            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={handleCopyCV}
                className="flex-1 py-2 rounded-xl btn-primary text-[11px] flex items-center justify-center gap-1.5"
              >
                {copiedCV ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCV ? (isAr ? "تم نسخ رابط السيرة الحية" : "Copied Live CV") : isAr ? "نسخ رابط السيرة الحية" : "Copy Live CV Link"}</span>
              </button>

              {!isInPersonVerified && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSimulateQRScan();
                  }}
                  className="px-3 py-2 rounded-xl bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-[11px] font-bold"
                >
                  {isAr ? "+ مسح لقاء" : "+ Scan"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* أفق الإنجازات ثلاثي الأبعاد (3D Isometric Cityscape) */}
      <div className="p-4 rounded-3xl wexk-surface space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
            <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{isAr ? "أفق الإنجازات ثلاثي الأبعاد" : "3D Proof-of-Work Cityscape"}</span>
          </div>
          <span className="text-[10px] wexk-muted">
            {selectedBarIndex !== null
              ? isAr
                ? `اليوم ${selectedBarIndex + 1}: ${dailyActivity[selectedBarIndex]} ساعات تركيز`
                : `Day ${selectedBarIndex + 1}: ${dailyActivity[selectedBarIndex]}h focus`
              : isAr
              ? "اضغط على أي عمود"
              : "Tap any bar"}
          </span>
        </div>

        <div className="h-24 flex items-end justify-between gap-1.5 px-1 pt-4">
          {dailyActivity.map((val, idx) => {
            const heightPct = Math.max(16, Math.min(100, val * 22));
            const active = val > 0;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedBarIndex(idx)}
                style={{ height: `${heightPct}%` }}
                className={`flex-1 rounded-t-lg transition-all relative ${
                  active
                    ? "bg-gradient-to-t from-[#059669] to-[#34D399] shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                    : "bg-white/10"
                } ${selectedBarIndex === idx ? "ring-2 ring-white scale-105" : ""}`}
              />
            );
          })}
        </div>
      </div>

      {/* بطاقات المهارات المتاحة للتبادل (Barter Skills) */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {userSkills.map((sk) => (
          <span
            key={sk}
            className="px-3 py-1 rounded-full wexk-surface text-xs font-bold text-zinc-200 flex items-center gap-1"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            <span>{sk}</span>
          </span>
        ))}
        {addingSkill ? (
          <div className="flex items-center gap-1">
            <input
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newSkillInput.trim()) {
                  setUserSkills([...userSkills, newSkillInput.trim()]);
                  setNewSkillInput("");
                  setAddingSkill(false);
                }
              }}
              placeholder={isAr ? "مهارة جديدة..." : "New skill..."}
              className="h-7 w-28 wexk-input rounded-full px-3 text-xs focus:outline-none"
              autoFocus
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAddingSkill(true)}
            className="w-7 h-7 rounded-full wexk-surface flex items-center justify-center text-[#38BDF8]"
            title={isAr ? "إضافة مهارة للتبادل" : "Add Barter Skill"}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* التبويبات الثلاثة النحيفة (Segmented Bar) */}
      <div className="grid grid-cols-3 p-1 rounded-full wexk-surface h-9 items-center text-xs font-bold">
        {[
          { id: "projects", label: isAr ? "مشاريعي" : "Projects" },
          { id: "contributions", label: isAr ? "مساهماتي" : "Contributions" },
          { id: "sessions", label: isAr ? "جلساتي" : "Sessions" },
        ].map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setActiveTab(tb.id as any)}
            className={`h-7 rounded-full transition ${
              activeTab === tb.id ? "btn-contrast" : "wexk-muted"
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* محتوى التبويبات بدون فراغ ميت */}
      {myPosts.length === 0 ? (
        <button
          type="button"
          onClick={onOpenCommandModal}
          className="w-full p-6 rounded-3xl border border-dashed border-white/20 text-center space-y-1.5 hover:border-[#0070F3] transition"
        >
          <div className="text-xs font-extrabold text-[#38BDF8]">
            {isAr ? "+ أضف أول مشروع أو إنجاز لك لإثبات خبرتك" : "+ Ship your first Proof of Work"}
          </div>
          <p className="text-[11px] wexk-muted">
            {isAr ? "يظهر مباشرة في رابط سيرتك الحية أمام الشركاء" : "Appears immediately on your Live CV"}
          </p>
        </button>
      ) : (
        <div className="space-y-2.5">
          {myPosts.map((p) => (
            <div key={p.id} className="p-3.5 rounded-2xl wexk-surface space-y-1.5">
              <div className="text-[10px] text-[#10B981] font-bold">{p.time} • {p.city}</div>
              <p className="text-xs text-zinc-100 leading-relaxed">{p.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* لوحة التحكم الذكية في مساحة العمل (Workspace Control Drawer) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end justify-center" onClick={() => setDrawerOpen(false)}>
          <div
            dir={isAr ? "rtl" : "ltr"}
            className="w-full max-w-md rounded-t-[28px] wexk-surface border-t p-5 space-y-4 max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-white">
                {isAr ? "لوحة التحكم في مساحة العمل" : "Workspace Control Center"}
              </span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-full wexk-input">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. وضع توفير البيانات الخارق (Ultra-Lite Data Saver) */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>{isAr ? "وضع توفير البيانات الخارق (3G/4G)" : "Ultra-Lite Data Saver"}</span>
                </div>
                <p className="text-[11px] wexk-muted">
                  {isAr ? "يوقف المؤثرات الثقيلة لتسريع التطبيق على الباقات المحدودة" : "Zero animations for low bandwidth"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUltraLite(!ultraLite)}
                className={`w-12 h-7 rounded-full p-1 transition shrink-0 ${
                  ultraLite ? "bg-[#10B981]" : "bg-white/15"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    ultraLite ? (isAr ? "-translate-x-5" : "translate-x-5") : ""
                  }`}
                />
              </button>
            </div>

            {/* 2. إدارة التواجد والخصوصية على الرادار */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold wexk-muted">
                {isAr ? "الخصوصية والظهور على الرادار:" : "Radar Visibility:"}
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                {[
                  { id: "public", label: isAr ? "ظهور عام" : "Public", icon: Eye },
                  { id: "verified", label: isAr ? "للموثقين" : "Verified", icon: ShieldCheck },
                  { id: "ghost", label: isAr ? "تخفّي" : "Ghost", icon: EyeOff },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRadarPrivacy(opt.id as any)}
                      className={`py-2 rounded-xl flex items-center justify-center gap-1 transition ${
                        radarPrivacy === opt.id ? "btn-primary" : "wexk-input wexk-muted"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. مخصصات الشريك الذكي (AI Co-Founder Context) */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold wexk-muted">
                {isAr ? "هدفك الحالي (يقرأه AI Co-Founder تلقائياً):" : "Current Mission for AI Co-Founder:"}
              </div>
              <input
                value={aiContextGoal}
                onChange={(e) => setAiContextGoal(e.target.value)}
                placeholder={isAr ? "مثال: أبني متجراً إلكترونياً وأبحث عن مصمم..." : "Your current focus goal..."}
                className="w-full h-10 wexk-input rounded-xl px-3.5 text-xs focus:outline-none"
              />
            </div>

            {/* 4. الهوية الأساسية وتبديل اللغة */}
            <div className="grid grid-cols-2 gap-2">
              <input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="h-10 wexk-input rounded-xl px-3 text-xs focus:outline-none"
                placeholder={isAr ? "الاسم" : "Name"}
              />
              <select
                value={userCity}
                onChange={(e) => setUserCity(e.target.value)}
                className="h-10 wexk-input rounded-xl px-3 text-xs bg-[#10141E] focus:outline-none"
              >
                {SYRIAN_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} className="bg-[#0B0F19]">
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(isAr ? "en" : "ar")}
                className="flex-1 h-10 rounded-xl wexk-input text-xs font-bold"
              >
                {isAr ? "تبديل اللغة إلى English" : "Switch to العربية"}
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="px-4 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isAr ? "خروج" : "Logout"}</span>
              </button>
            </div>

            <div className="text-center text-[11px] wexk-muted pt-1">
              {isAr ? "الخصوصية • الشروط • WEXK سوريا" : "Privacy • Terms • WEXK Syria"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
