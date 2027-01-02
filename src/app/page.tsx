"use client";

import React, { useState, useEffect } from "react";
import {
  Radio, Zap, Users, User, Plus, X, Repeat, MapPin, CheckCircle2
} from "lucide-react";
import { CosmicAuth, AuthUserData } from "../components/CosmicAuth";
import { HomeRadar, ExecutionPost } from "../components/HomeRadar";
import { FocusAndAI } from "../components/FocusAndAI";
import { WarRoomMessages, INITIAL_WAR_ROOMS, WarRoomTable } from "../components/WarRoomMessages";
import { ProfilePage } from "../components/ProfilePage";
import { InstallAppBanner } from "../components/InstallAppBanner";
import { wexkCloud } from "../lib/supabase";

type MainScreen = "radar" | "focus" | "tables" | "profile";

const INITIAL_SYRIAN_POSTS: ExecutionPost[] = [
  {
    id: "p-sy-1",
    author: "سامر الحسن",
    handle: "@samer_dev",
    city: "دمشق وريفها",
    template: "partner",
    skillSwap: "أبرمج لك موقعك بـ Next.js مقابل تصميم هوية بصرية UI/UX",
    hubLocation: "مقهى الروضة - دمشق",
    content: "أبني منصة تجارة إلكترونية خفيفة للسوق السوري، أبحث عن مصمم واجهات في دمشق لتبادل الخبرات والانطلاق هذا الأسبوع.",
    time: "منذ 15 د",
    endorsements: 12,
    verified: true,
  },
  {
    id: "p-sy-2",
    author: "كريم الدمشقي",
    handle: "@karim_de",
    city: "مغترب سوري (الخارج)",
    isExpat: true,
    template: "problem",
    content: "نحتاج مطور React في دمشق أو حلب للعمل عن بُعد على لوحة تحكم ذكية (الميزانية جاهزة والدفع مضمون ومباشر).",
    time: "منذ 40 د",
    endorsements: 19,
    verified: true,
  },
  {
    id: "p-sy-3",
    author: "ليان الشامي",
    handle: "@layan_ui",
    city: "دمشق وريفها",
    template: "build",
    hubLocation: "مساحة عمل المزة - دمشق",
    content: "أنهيت اليوم تصميم نظام الألوان الكربوني وتجربة المستخدم بيد واحدة لتطبيق عمل محلي سريع على شبكات 3G.",
    time: "منذ ساعة",
    endorsements: 24,
    verified: true,
  },
];

export default function WEXKSovereignOS() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [appLang, setAppLang] = useState<"ar" | "en">("ar");
  const [activeScreen, setActiveScreen] = useState<MainScreen>("radar");

  // هوية المستخدم
  const [userName, setUserName] = useState("");
  const [userHandle, setUserHandle] = useState("");
  const [userCity, setUserCity] = useState("دمشق وريفها");
  const [isFounder, setIsFounder] = useState(false);
  const [userSkills, setUserSkills] = useState<string[]>([]);
  const [aiContextGoal, setAiContextGoal] = useState("");

  // حالة الطاقة والبيانات والخصوصية
  const [powerStable, setPowerStable] = useState(true);
  const [ultraLite, setUltraLite] = useState(false);
  const [radarPrivacy, setRadarPrivacy] = useState<"public" | "verified" | "ghost">("public");

  // حالة مفاعل التركيز
  const [isFocusing, setIsFocusing] = useState(false);
  const [currentMission, setCurrentMission] = useState("");
  const [focusHours, setFocusHours] = useState(14);
  const [shippedCount, setShippedCount] = useState(3);
  const [inPersonVerifications, setInPersonVerifications] = useState(1);
  const [dailyActivity, setDailyActivity] = useState<number[]>([2, 4, 1, 5, 3, 4, 6]);

  // الساحة وطاولات العمل
  const [posts, setPosts] = useState<ExecutionPost[]>(INITIAL_SYRIAN_POSTS);
  const [tables, setTables] = useState<WarRoomTable[]>(INITIAL_WAR_ROOMS);
  const [activeTableId, setActiveTableId] = useState<string | null>(null);

  // نافذة الأوامر السريعة (+)
  const [commandOpen, setCommandOpen] = useState(false);
  const [composerTemplate, setComposerTemplate] = useState<"problem" | "build" | "partner" | null>(null);
  const [draftContent, setDraftContent] = useState("");
  const [draftSkillSwap, setDraftSkillSwap] = useState("");
  const [draftHub, setDraftHub] = useState("");

  // مزامنة المنشورات مع السحابة (Optimistic UI + Background Sync)
  useEffect(() => {
    if (!isAuthenticated) return;
    const syncCloud = async () => {
      const rows = await wexkCloud.fetchAllPosts();
      if (Array.isArray(rows) && rows.length > 0) {
        const cloudMapped: ExecutionPost[] = rows.map((r: any) => ({
          id: r.id,
          author: r.author,
          handle: r.handle,
          city: r.location || "دمشق وريفها",
          isExpat: (r.location || "").includes("مغترب"),
          template: (r.session_mode as any) || "build",
          content: r.content,
          time: "الآن",
          endorsements: r.likes || 1,
          verified: true,
        }));
        setPosts((prev) => {
          const existingIds = new Set(cloudMapped.map((c) => c.id));
          const merged = [...cloudMapped, ...prev.filter((p) => !existingIds.has(p.id))];
          return merged;
        });
      }
    };
    syncCloud();
    const interval = setInterval(syncCloud, 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleAuthSuccess = (data: AuthUserData) => {
    setUserName(data.userName);
    setUserHandle(data.userHandle);
    setUserCity(data.city);
    setIsFounder(!!data.isFounder);
    setUserSkills(data.selectedSkills || []);
    if (data.detectedLang) setAppLang(data.detectedLang);
    if (data.primaryGoal) setAiContextGoal(data.primaryGoal);
    setIsAuthenticated(true);

    wexkCloud.upsertUser({
      handle: data.userHandle,
      user_name: data.userName,
      email: data.email || `${data.userHandle.replace("@", "")}@wexk.sy`,
      city: data.city,
      skills: data.selectedSkills || [],
      bio: data.primaryGoal || "",
      is_founder: !!data.isFounder,
    });
  };

  const handlePublishActionPost = (
    content: string,
    template: "problem" | "build" | "partner",
    skillSwap?: string,
    hubLocation?: string
  ) => {
    if (!content.trim()) return;
    const newPost: ExecutionPost = {
      id: `exec-${Date.now()}`,
      author: userName,
      handle: userHandle,
      city: userCity,
      isExpat: userCity.includes("مغترب"),
      template,
      skillSwap: skillSwap?.trim() || undefined,
      hubLocation: hubLocation?.trim() || undefined,
      content: content.trim(),
      time: appLang === "ar" ? "الآن" : "Now",
      endorsements: 1,
      endorsed: true,
      verified: true,
    };

    // Optimistic UI: يظهر فوراً في 0ms
    setPosts((prev) => [newPost, ...prev]);
    if (template === "build") setShippedCount((c) => c + 1);

    wexkCloud.upsertPost({
      id: newPost.id,
      author: newPost.author,
      handle: newPost.handle,
      sessionMode: template,
      createdAt: Date.now(),
      content: newPost.content,
      location: newPost.city,
      likes: 1,
      views: 1,
      comments: [],
    });
  };

  if (!isAuthenticated) {
    return <CosmicAuth onSuccess={handleAuthSuccess} />;
  }

  const isAr = appLang === "ar";

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className={`min-h-dvh max-w-md mx-auto relative app-shell select-none ${ultraLite ? "ultra-lite" : ""}`}
    >
      <InstallAppBanner lang={appLang} />

      {/* الشريط العلوي الزجاجي النظيف */}
      <header className="sticky top-0 z-30 h-13 px-4 bg-[#06080D]/85 backdrop-blur-xl border-b wexk-divider flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg overflow-hidden border border-white/15 bg-[#06080D]">
            <img src="/icon-512.png" alt="WEXK" className="w-full h-full object-cover scale-[1.32]" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-white">WEXK</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] font-bold">
            SYRIA
          </span>
        </div>

        <button
          type="button"
          onClick={() => setActiveScreen("focus")}
          className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition ${
            isFocusing
              ? "bg-[#10B981] text-black animate-pulse"
              : "wexk-surface text-[#38BDF8]"
          }`}
        >
          <Zap className="w-3 h-3" />
          <span>{isFocusing ? (isAr ? "جلسة نشطة" : "Live Sprint") : isAr ? "ابدأ تركيز" : "Focus"}</span>
        </button>
      </header>

      {/* الشاشات الأربع الرئيسية */}
      <main>
        {activeScreen === "radar" && (
          <HomeRadar
            lang={appLang}
            userName={userName}
            userHandle={userHandle}
            userCity={userCity}
            isFocusingNow={isFocusing}
            currentMission={currentMission}
            powerStable={powerStable}
            onTogglePower={() => setPowerStable(!powerStable)}
            posts={posts}
            onEndorsePost={(id) =>
              setPosts((prev) =>
                prev.map((p) =>
                  p.id === id
                    ? { ...p, endorsed: !p.endorsed, endorsements: p.endorsed ? p.endorsements - 1 : p.endorsements + 1 }
                    : p
                )
              )
            }
            onOpenWarRoom={(title, partnerName) => {
              const newId = `wr-${Date.now()}`;
              setTables((prev) => [
                {
                  id: newId,
                  title,
                  city: userCity,
                  members: [userName, partnerName],
                  maxMembers: 4,
                  agreement: {
                    deliverable: title,
                    duration: "48 ساعة",
                    exchange: "تعاون وتبادل مهارات",
                  },
                  autoCloseHours: 24,
                  partnerStable: true,
                  tasks: [{ id: `tk-${Date.now()}`, text: "تحديد خطة العمل المشتركة", done: false }],
                  messages: [],
                },
                ...prev,
              ]);
              setActiveTableId(newId);
              setActiveScreen("tables");
            }}
            onStartFocusQuick={() => {
              setCurrentMission(isAr ? "جلسة عمل جماعية في دمشق" : "Damascus Hub Sprint");
              setIsFocusing(true);
              setActiveScreen("focus");
            }}
          />
        )}

        {activeScreen === "focus" && (
          <FocusAndAI
            lang={appLang}
            userName={userName}
            userCity={userCity}
            userSkills={userSkills}
            aiContextGoal={aiContextGoal}
            powerStable={powerStable}
            onTogglePower={() => setPowerStable(!powerStable)}
            mission={currentMission}
            setMission={setCurrentMission}
            isFocusing={isFocusing}
            setIsFocusing={setIsFocusing}
            onCompleteSession={(mins) => {
              setFocusHours((h) => Number((h + mins / 60).toFixed(1)));
              setDailyActivity((arr) => {
                const copy = [...arr];
                copy[copy.length - 1] = (copy[copy.length - 1] || 0) + 1;
                return copy;
              });
            }}
            onPublishActionPost={(content, tpl) => {
              handlePublishActionPost(content, tpl);
              setActiveScreen("radar");
            }}
          />
        )}

        {activeScreen === "tables" && (
          <WarRoomMessages
            lang={appLang}
            userName={userName}
            userCity={userCity}
            tables={tables}
            setTables={setTables}
            activeTableId={activeTableId}
            setActiveTableId={setActiveTableId}
          />
        )}

        {activeScreen === "profile" && (
          <ProfilePage
            lang={appLang}
            setLang={setAppLang}
            userName={userName}
            setUserName={setUserName}
            userHandle={userHandle}
            userCity={userCity}
            setUserCity={setUserCity}
            isFounder={isFounder}
            userSkills={userSkills}
            setUserSkills={setUserSkills}
            focusHours={focusHours}
            shippedCount={shippedCount}
            inPersonVerifications={inPersonVerifications}
            onSimulateQRScan={() => setInPersonVerifications((v) => v + 1)}
            dailyActivity={dailyActivity}
            posts={posts}
            ultraLite={ultraLite}
            setUltraLite={setUltraLite}
            radarPrivacy={radarPrivacy}
            setRadarPrivacy={setRadarPrivacy}
            aiContextGoal={aiContextGoal}
            setAiContextGoal={setAiContextGoal}
            onOpenCommandModal={() => setCommandOpen(true)}
            onLogout={() => setIsAuthenticated(false)}
          />
        )}
      </main>

      {/* الشريط السفلي العائم مع زر الأوامر (+) المدمج في المنتصف */}
      <nav className="fixed bottom-3 inset-x-3 z-30 max-w-md mx-auto floating-dock h-15 px-2">
        <div className="h-full grid grid-cols-5 items-center">
          <button
            type="button"
            onClick={() => setActiveScreen("radar")}
            className={`flex flex-col items-center justify-center gap-0.5 transition ${
              activeScreen === "radar" ? "text-[#0070F3]" : "wexk-muted"
            }`}
          >
            <Radio className="w-5 h-5" />
            <span className="text-[10px] font-bold">{isAr ? "الرادار" : "Radar"}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen("focus")}
            className={`flex flex-col items-center justify-center gap-0.5 transition ${
              activeScreen === "focus" ? "text-[#10B981]" : "wexk-muted"
            }`}
          >
            <Zap className="w-5 h-5" />
            <span className="text-[10px] font-bold">{isAr ? "التركيز" : "Focus"}</span>
          </button>

          {/* زر الأوامر السريعة (+) في المنتصف */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setComposerTemplate(null);
                setCommandOpen(true);
              }}
              className="w-11 h-11 rounded-full btn-primary flex items-center justify-center shadow-[0_0_25px_rgba(0,112,243,0.5)]"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTableId(null);
              setActiveScreen("tables");
            }}
            className={`flex flex-col items-center justify-center gap-0.5 transition ${
              activeScreen === "tables" ? "text-[#0070F3]" : "wexk-muted"
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-bold">{isAr ? "الطاولات" : "Tables"}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen("profile")}
            className={`flex flex-col items-center justify-center gap-0.5 transition ${
              activeScreen === "profile" ? "text-white" : "wexk-muted"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-bold">{isAr ? "ملفي" : "Profile"}</span>
          </button>
        </div>
      </nav>

      {/* قائمة الأوامر السريعة المنبثقة (Floating Command Palette) */}
      {commandOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5" onClick={() => setCommandOpen(false)}>
          <div
            dir={isAr ? "rtl" : "ltr"}
            className="w-full max-w-sm rounded-3xl wexk-surface p-5 space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-white">
                {isAr ? "قائمة الأوامر السريعة" : "Quick Command Palette"}
              </span>
              <button type="button" onClick={() => setCommandOpen(false)}><X className="w-4 h-4 wexk-muted" /></button>
            </div>

            {!composerTemplate ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCommandOpen(false);
                    setIsFocusing(true);
                    setActiveScreen("focus");
                  }}
                  className="w-full p-3.5 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/35 text-start flex items-center gap-3 hover:scale-[1.01] transition"
                >
                  <Zap className="w-5 h-5 text-[#10B981] shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold text-white">
                      {isAr ? "1. بدء جلسة تركيز علنية (على الرادار)" : "1. Launch Live Focus Sprint"}
                    </div>
                    <div className="text-[11px] wexk-muted">
                      {isAr ? "يفتح مفاعل الـ 25 دقيقة ويظهرك للشركاء" : "Opens 3D Reactor & puts you on Radar"}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setComposerTemplate("partner")}
                  className="w-full p-3.5 rounded-2xl bg-[#0070F3]/15 border border-[#0070F3]/35 text-start flex items-center gap-3 hover:scale-[1.01] transition"
                >
                  <Users className="w-5 h-5 text-[#38BDF8] shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold text-white">
                      {isAr ? "2. طلب شريك / تبادل مهارات / مشكلة تقنية" : "2. Partner Request / Skill Swap"}
                    </div>
                    <div className="text-[11px] wexk-muted">
                      {isAr ? "انشر في ساحة مدينتك أو للمغتربين السوريين" : "Post to your city or Diaspora"}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setComposerTemplate("build")}
                  className="w-full p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-start flex items-center gap-3 hover:scale-[1.01] transition"
                >
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold text-white">
                      {isAr ? "3. توثيق إنجاز اليوم (Build in Public)" : "3. Log Today's Proof of Work"}
                    </div>
                    <div className="text-[11px] wexk-muted">
                      {isAr ? "يضيء عموداً أخضر في ملفك الهولوغرامي" : "Lights up a 3D bar on your profile"}
                    </div>
                  </div>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  {[
                    { id: "partner", label: isAr ? "طلب شريك" : "Partner" },
                    { id: "problem", label: isAr ? "مشكلة تقنية" : "Problem" },
                    { id: "build", label: isAr ? "إنجاز علني" : "Build" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setComposerTemplate(t.id as any)}
                      className={`py-1.5 rounded-xl ${composerTemplate === t.id ? "btn-primary" : "wexk-input wexk-muted"}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <textarea
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  rows={3}
                  placeholder={
                    composerTemplate === "problem"
                      ? isAr ? "اشرح المشكلة التقنية التي تواجهها في سطرين..." : "Describe the challenge..."
                      : composerTemplate === "partner"
                      ? isAr ? "ما المشروع الذي تبنيه ومن الشريك الذي تحتاجه؟..." : "What are you building and who do you need?..."
                      : isAr ? "ماذا أنجزت اليوم في مشروعك؟..." : "What did you ship today?..."
                  }
                  className="w-full wexk-input rounded-2xl p-3 text-xs leading-relaxed focus:outline-none"
                  autoFocus
                />

                <div className="relative flex items-center">
                  <Repeat className="w-3.5 h-3.5 text-amber-400 absolute right-3.5" />
                  <input
                    value={draftSkillSwap}
                    onChange={(e) => setDraftSkillSwap(e.target.value)}
                    placeholder={isAr ? "تبادل مهارة (اختياري): أقدم كذا مقابل كذا..." : "Skill swap offer (optional)..."}
                    className="w-full h-9 wexk-input rounded-xl pr-9 pl-3 text-[11px] focus:outline-none"
                  />
                </div>

                <div className="relative flex items-center">
                  <MapPin className="w-3.5 h-3.5 text-[#10B981] absolute right-3.5" />
                  <input
                    value={draftHub}
                    onChange={(e) => setDraftHub(e.target.value)}
                    placeholder={isAr ? "مكان العمل الحضوري (مثال: مقهى الروضة - دمشق)..." : "Hub location (optional)..."}
                    className="w-full h-9 wexk-input rounded-xl pr-9 pl-3 text-[11px] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handlePublishActionPost(draftContent, composerTemplate, draftSkillSwap, draftHub);
                    setDraftContent("");
                    setDraftSkillSwap("");
                    setDraftHub("");
                    setCommandOpen(false);
                    setActiveScreen("radar");
                  }}
                  className="w-full h-11 btn-primary text-xs"
                >
                  {isAr ? "نشر في الساحة الآن" : "Publish Now"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
