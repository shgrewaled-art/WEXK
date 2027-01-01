"use client";

import React, { useState } from "react";
import {
  Search, Bell, ArrowRight, Settings,
  LogOut, ChevronLeft, Languages, Sun, Moon,
  MoreHorizontal, Lock, FileCheck,
  Sparkles, Download, Phone, Video,
  MessageCircle, MapPin, Edit3, Share, Plus, X,
  HelpCircle, Send, Crown
} from "lucide-react";
import { Post, TabType, BadgeType, StoryItem } from "./wexk-data";
import { TRANSLATIONS, Lang } from "./wexk-i18n";
import { MessagesAndMajalisView } from "./wexk-chat";
import { QrModal } from "../components/QrModal";
import { StudioAndField } from "../components/StudioAndField";
import { PhotoEditorModal } from "../components/PhotoEditorModal";

interface ViewsProps {
  activeTab: TabType | "field";
  setActiveTab: (tab: any) => void;
  city: string;
  userName: string;
  setUserName: (v: string) => void;
  userHandle: string;
  isFounder?: boolean;
  userSkills: string[];
  setUserSkills: (s: string[]) => void;
  completedSessionsCount: number;
  onIncrementSessions: () => void;
  userBio: string;
  setUserBio: (v: string) => void;
  userLink: string;
  setUserLink: (v: string) => void;
  userAvatar: string | null;
  setUserAvatar: (v: string | null) => void;
  posts: Post[];
  notifications?: { id: string; text: string; time: string }[];
  onToggleLike: (id: string) => void;
  onToggleRepost: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onOpenComments: (post: Post) => void;
  onOpenMenu: (post: Post) => void;
  onPublishAvatarPost: (avatarUrl: string, caption: string) => void;
  onAddStory: (story: StoryItem) => void;
  onOpenComposer: () => void;
  onShareMajlisToFeed?: (majlisName: string, inviteUrl: string) => void;
  followedHandles: Record<string, boolean>;
  onToggleFollow: (handle: string) => void;
  watchHistory: { title: string; time: string }[];
  onLogout: () => void;
  renderBadge: (b: BadgeType, onClick?: () => void) => React.ReactNode;
  onShowBadgeInfo: (info: { title: string; desc: string }) => void;
  appLang: Lang;
  setAppLang: (l: Lang) => void;
  lightMode: boolean;
  setLightMode: (v: boolean) => void;
  viewedUser?: { author: string; handle: string; badge: BadgeType } | null;
  onClearViewedUser?: () => void;
  chatPartner?: { name: string; handle: string } | null;
  onStartDirectChat?: (name: string, handle: string) => void;
}

export function SecondaryViews({
  activeTab, setActiveTab, city, userName, setUserName, userHandle,
  isFounder = false, userSkills, setUserSkills, completedSessionsCount, onIncrementSessions,
  userBio, setUserBio, userLink, setUserLink, userAvatar, setUserAvatar,
  posts, notifications = [], onOpenComments, onOpenComposer, onShareMajlisToFeed,
  followedHandles, onToggleFollow, onLogout, appLang, setAppLang, lightMode, setLightMode,
  viewedUser, onClearViewedUser, chatPartner, onStartDirectChat
}: ViewsProps) {
  const isAr = appLang === "ar";
  const t = TRANSLATIONS[appLang];
  const [searchQuery, setSearchQuery] = useState("");
  const [notifFilter, setNotifFilter] = useState<"all" | "projects" | "mentions">("all");
  const [notifCleared, setNotifCleared] = useState(false);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [showQRModal, setShowQRModal] = useState(false);
  const [rawAvatarToCrop, setRawAvatarToCrop] = useState<string | null>(null);
  const [profileSubTab, setProfileSubTab] = useState<"projects" | "contributions" | "sessions">("projects");

  const [settingsSubView, setSettingsSubView] = useState<"main" | "memory" | "appearance" | "privacy" | "terms" | "support">("main");
  const [privacySettings, setPrivacySettings] = useState({ followersVisibility: "Everyone", postsVisibility: "Everyone" });
  const [aiPersona, setAiPersona] = useState<"direct" | "teacher" | "strict" | "friendly">("direct");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportSent, setSupportSent] = useState(false);

  if (activeTab === "field" || activeTab === "studio") {
    return (
      <StudioAndField
        mode={activeTab}
        userHandle={userHandle}
        city={city}
        lightMode={lightMode}
        appLang={appLang}
        onOpenChat={() => setActiveTab("messages")}
        onSessionCompleted={() => onIncrementSessions()}
      />
    );
  }

  if (activeTab === "messages" || activeTab === "majalis") {
    return (
      <MessagesAndMajalisView
        userName={userName}
        userHandle={userHandle}
        cardBg="wexk-surface"
        subText="wexk-muted"
        appLang={appLang}
        initialPartner={chatPartner}
        onShareMajlisToFeed={onShareMajlisToFeed}
      />
    );
  }

  if (activeTab === "profile") {
    const isOtherUser = !!viewedUser && viewedUser.handle !== userHandle;
    const targetName = isOtherUser ? viewedUser.author : userName;
    const targetHandle = isOtherUser ? viewedUser.handle : userHandle;
    const cleanHandle = targetHandle.replace(/^@+/, "");

    const targetPosts = posts.filter(
      (p) => p.handle === targetHandle && p.id !== "welcome-wexk" && !p.content.includes("تحديث الصورة الشخصية")
    );

    const isFollowingTarget = !!followedHandles[targetHandle];
    const realContributionsCount = isOtherUser ? 0 : targetPosts.length + completedSessionsCount;

    const todayLevel =
      realContributionsCount === 0 ? 0 : realContributionsCount === 1 ? 1 : realContributionsCount === 2 ? 2 : 3;
    const contributionsGrid = Array.from({ length: 60 }, (_, i) => (i === 59 ? todayLevel : 0));

    const arMonths = ["كانون ٢", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين ١", "تشرين ٢", "كانون ١"];
    const enMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const dynamicMonths = [-4, -3, -2, -1, 0].map((offset) => {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      return isAr ? arMonths[d.getMonth()] : enMonths[d.getMonth()];
    });

    return (
      <div className="min-h-screen overflow-y-auto overflow-x-hidden px-4 pt-6 pb-28 space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              if (isOtherUser && onClearViewedUser) onClearViewedUser();
              setActiveTab("home");
            }}
            className="p-2 rounded-full wexk-surface"
          >
            <ArrowRight strokeWidth={1.5} className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <button onClick={() => setShowQRModal(true)} className="p-2 rounded-full wexk-surface">
              <Share strokeWidth={1.5} className="w-5 h-5" />
            </button>
            {!isOtherUser && (
              <button
                onClick={() => {
                  setSettingsSubView("main");
                  setActiveTab("settings");
                }}
                className="p-2 rounded-full wexk-surface"
              >
                <Settings strokeWidth={1.5} className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center text-center space-y-2.5">
          {!isOtherUser ? (
            <label className="relative cursor-pointer">
              <div className="w-24 h-24 rounded-full wexk-surface flex items-center justify-center text-3xl font-bold overflow-hidden">
                {userAvatar ? (
                  <img src={userAvatar} alt="profile" className="w-full h-full object-cover" />
                ) : (
                  targetName[0] || "W"
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") setRawAvatarToCrop(reader.result);
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          ) : (
            <div className="w-24 h-24 rounded-full wexk-surface flex items-center justify-center text-3xl font-bold">
              {targetName[0] || "W"}
            </div>
          )}

          <div>
            <div className="flex items-center justify-center gap-1.5">
              <h1 className="text-2xl font-bold tracking-tight">{targetName}</h1>
              {!isOtherUser && isFounder && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0070F3]/15 text-[#0070F3] text-[11px] font-bold">
                  <Crown strokeWidth={2} className="w-3.5 h-3.5" />
                  <span>{isAr ? "المؤسس" : "Founder"}</span>
                </span>
              )}
            </div>
            <div className="text-xs flex items-center justify-center gap-1 mt-1 wexk-muted">
              <span>{city || (isAr ? "مدينتك" : "Your City")}</span>
              <MapPin strokeWidth={1.5} className="w-3.5 h-3.5 text-[#0070F3]" />
            </div>
          </div>

          {!isOtherUser && userBio && (
            <p className="text-xs max-w-xs leading-relaxed wexk-muted">{userBio}</p>
          )}

          {!isOtherUser ? (
            <button
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              className="px-6 py-2.5 rounded-full wexk-surface text-xs font-bold inline-flex items-center gap-2 transition"
            >
              <Edit3 strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>{isAr ? "تعديل الملف" : "Edit Profile"}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => onToggleFollow(targetHandle)}
                className={`px-5 py-2 rounded-full text-xs font-bold ${
                  isFollowingTarget ? "wexk-surface" : "btn-primary"
                }`}
              >
                {isFollowingTarget ? (isAr ? "متابَع" : "Following") : isAr ? "متابعة" : "Follow"}
              </button>
              <button
                onClick={() => {
                  if (onStartDirectChat) onStartDirectChat(targetName, targetHandle);
                  else setActiveTab("messages");
                }}
                className="px-5 py-2 rounded-full btn-primary text-xs font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle strokeWidth={1.5} className="w-3.5 h-3.5" />
                <span>{isAr ? "مراسلة" : "Message"}</span>
              </button>
              <button
                onClick={() => {
                  if (onStartDirectChat) onStartDirectChat(targetName, targetHandle);
                  else setActiveTab("messages");
                }}
                className="p-2.5 rounded-full wexk-surface"
              >
                <Phone strokeWidth={1.5} className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (onStartDirectChat) onStartDirectChat(targetName, targetHandle);
                  else setActiveTab("messages");
                }}
                className="p-2.5 rounded-full wexk-surface"
              >
                <Video strokeWidth={1.5} className="w-4 h-4 text-[#0070F3]" />
              </button>
            </div>
          )}

          {!isOtherUser && isEditingProfile && (
            <div className="w-full p-4 rounded-2xl wexk-surface space-y-3 text-start mt-2 overflow-hidden">
              <input value={userName} onChange={(e) => setUserName(e.target.value)} className="w-full wexk-input rounded-full px-4 py-2.5 text-xs select-text" />
              <input value={userBio} onChange={(e) => setUserBio(e.target.value)} placeholder={isAr ? "نبذة مختصرة..." : "Short bio..."} className="w-full wexk-input rounded-full px-4 py-2.5 text-xs select-text" />
              <input value={userLink} onChange={(e) => setUserLink(e.target.value)} placeholder="https://..." className="w-full wexk-input rounded-full px-4 py-2.5 text-xs select-text" />

              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold">{isAr ? "مهاراتك (أضف أو احذف)" : "Your Skills"}</div>
                <div className="flex items-center gap-2 w-full">
                  <input
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    placeholder={isAr ? "أضف مهارة جديدة..." : "Add a skill..."}
                    className="flex-1 min-w-0 wexk-input rounded-full px-4 py-2 text-xs select-text"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newSkillInput.trim()) return;
                      if (!userSkills.includes(newSkillInput.trim())) {
                        setUserSkills([...userSkills, newSkillInput.trim()]);
                      }
                      setNewSkillInput("");
                    }}
                    className="px-4 py-2 btn-primary text-xs flex items-center gap-1 shrink-0"
                  >
                    <Plus strokeWidth={2} className="w-3.5 h-3.5" />
                    <span>{isAr ? "إضافة" : "Add"}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {userSkills.map((sk) => (
                    <span key={sk} className="px-3 py-1 rounded-full wexk-input text-xs flex items-center gap-1.5">
                      <span>{sk}</span>
                      <button type="button" onClick={() => setUserSkills(userSkills.filter((item) => item !== sk))}>
                        <X strokeWidth={2} className="w-3 h-3 text-rose-400" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <button onClick={() => setIsEditingProfile(false)} className="w-full py-2.5 btn-primary text-xs">
                {isAr ? "حفظ" : "Save"}
              </button>
            </div>
          )}
        </div>
        {/* بطاقة نشاطك في WEXK (أحمر بسيط / أزرق متوسط / أخضر مكتمل + الأشهر الفعلية) */}
        <div className="p-4 rounded-2xl wexk-surface space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xl font-bold font-mono tabular-nums">{realContributionsCount}</div>
              <div className="text-[11px] wexk-muted">{isAr ? "مساهمة" : "Contributions"}</div>
            </div>
            <div className="text-end">
              <div className="text-sm font-bold">{isAr ? "نشاطك في WEXK" : "WEXK Activity"}</div>
              <div className="text-[10px] wexk-muted flex items-center justify-end gap-2 mt-0.5">
                <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-xs bg-rose-500 inline-block" />{isAr ? "بسيط" : "Light"}</span>
                <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-xs bg-[#0070F3] inline-block" />{isAr ? "متوسط" : "Med"}</span>
                <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-xs bg-[#10B981] inline-block" />{isAr ? "مكتمل" : "Full"}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-15 gap-1.5">
            {contributionsGrid.map((lvl, idx) => (
              <div
                key={idx}
                className={`h-3.5 rounded-[4px] ${
                  lvl === 1
                    ? "bg-rose-500"
                    : lvl === 2
                    ? "bg-[#0070F3]"
                    : lvl === 3
                    ? "bg-[#10B981]"
                    : "bg-current opacity-10"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1 wexk-muted">
            {dynamicMonths.map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </div>
        </div>

        {/* قسم مهاراتي */}
        <div className="space-y-3">
          <h2 className="text-base font-bold">{isAr ? "مهاراتي" : "My Skills"}</h2>
          {userSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {userSkills.map((sk) => (
                <span key={sk} className="px-4 py-2 rounded-full wexk-surface text-xs font-semibold">
                  {sk}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs wexk-muted">
              {isAr ? "اضغط على (تعديل الملف) لإضافة مهاراتك." : "Tap (Edit Profile) to add your skills."}
            </p>
          )}
        </div>

        {/* التبويبات الثلاثة */}
        <div>
          <div className="grid grid-cols-3 border-b wexk-divider">
            {[
              { id: "projects", label: isAr ? "مشاريعي" : "Projects" },
              { id: "contributions", label: isAr ? "مساهماتي" : "Contributions" },
              { id: "sessions", label: isAr ? "جلساتي" : "Sessions" },
            ].map((tb) => {
              const active = profileSubTab === tb.id;
              return (
                <button
                  key={tb.id}
                  onClick={() => setProfileSubTab(tb.id as any)}
                  className={`py-3 text-xs font-bold relative transition ${
                    active ? "" : "wexk-muted"
                  }`}
                >
                  <span>{tb.label}</span>
                  {active && (
                    <span className="w-12 h-[2.5px] rounded-full bg-[#0070F3] absolute bottom-0 left-1/2 -translate-x-1/2" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="divide-y wexk-divider">
            {targetPosts.length > 0 ? (
              targetPosts.map((p) => (
                <div key={p.id} className="py-4 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-bold text-sm">{p.content.slice(0, 48)}</div>
                    <div className="text-xs wexk-muted">{p.time}</div>
                  </div>
                  <button onClick={() => onOpenComments(p)} className="p-2 wexk-muted">
                    <MoreHorizontal strokeWidth={1.5} className="w-5 h-5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs wexk-muted">
                {isAr ? "لا توجد عناصر منشورة في هذا القسم بعد." : "No items published in this section yet."}
              </div>
            )}
          </div>
        </div>

        {/* زر النشر العائم (+) داخل صفحة حسابي أيضاً */}
        {!isOtherUser && (
          <button
            onClick={onOpenComposer}
            className="fixed bottom-22 left-5 z-20 w-13 h-13 rounded-full btn-contrast shadow-2xl flex items-center justify-center active:scale-95 transition"
            aria-label="New Post"
          >
            <Plus strokeWidth={2} className="w-6 h-6" />
          </button>
        )}

        {/* محرر قص وتكبير الصورة الشخصية والفلاتر */}
        {rawAvatarToCrop && (
          <PhotoEditorModal
            imageSrc={rawAvatarToCrop}
            isAvatar={true}
            appLang={appLang}
            onCancel={() => setRawAvatarToCrop(null)}
            onConfirm={(croppedUrl) => {
              setUserAvatar(croppedUrl);
              setRawAvatarToCrop(null);
            }}
          />
        )}

        {showQRModal && (
          <QrModal
            userName={targetName}
            cleanHandle={cleanHandle}
            appLang={appLang}
            lightMode={lightMode}
            onClose={() => setShowQRModal(false)}
          />
        )}
      </div>
    );
  }

  // 5. الإعدادات
  if (activeTab === "settings") {
    const handleExportData = () => {
      const payload = { userName, userHandle, city, skills: userSkills, postsCount: posts.length, exportedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wexk-data-${userHandle.replace("@", "") || "user"}.json`;
      a.click();
    };

    const privacyOpts = isAr ? ["الجميع", "المتابَعون", "أنا فقط"] : ["Everyone", "Following", "Only me"];
    const personas = isAr
      ? [
          { id: "direct", label: "مهني ومباشر" },
          { id: "teacher", label: "معلم صبور" },
          { id: "strict", label: "مدرب حازم" },
          { id: "friendly", label: "لطيف وودود" },
        ]
      : [
          { id: "direct", label: "Direct & Pro" },
          { id: "teacher", label: "Patient Mentor" },
          { id: "strict", label: "Strict Coach" },
          { id: "friendly", label: "Friendly" },
        ];

    return (
      <div className="min-h-screen overflow-y-auto px-4 pt-6 pb-28 space-y-3">
        <div className="flex items-center gap-2 pb-3 border-b wexk-divider">
          <button onClick={() => (settingsSubView === "main" ? setActiveTab("profile") : setSettingsSubView("main"))} className="p-1.5">
            <ArrowRight strokeWidth={1.5} className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm">{t.settingsTitle}</span>
        </div>

        {settingsSubView === "main" && (
          <div className="space-y-2.5">
            <button onClick={() => setSettingsSubView("privacy")} className="w-full p-4 rounded-2xl wexk-surface flex items-center justify-between text-start"><div className="flex items-center gap-3"><Lock strokeWidth={1.5} className="w-4 h-4" /><div className="text-xs font-bold">{t.privacyTitle}</div></div><ChevronLeft strokeWidth={1.5} className="w-4 h-4" /></button>
            <button onClick={() => setSettingsSubView("memory")} className="w-full p-4 rounded-2xl wexk-surface flex items-center justify-between text-start"><div className="flex items-center gap-3"><Sparkles strokeWidth={1.5} className="w-4 h-4" /><div className="text-xs font-bold">{t.aiSettingsTitle}</div></div><ChevronLeft strokeWidth={1.5} className="w-4 h-4" /></button>
            <button onClick={() => setSettingsSubView("appearance")} className="w-full p-4 rounded-2xl wexk-surface flex items-center justify-between text-start"><div className="flex items-center gap-3"><Languages strokeWidth={1.5} className="w-4 h-4" /><div className="text-xs font-bold">{t.appearanceTitle}</div></div><ChevronLeft strokeWidth={1.5} className="w-4 h-4" /></button>
            <button onClick={() => { setSupportSent(false); setSettingsSubView("support"); }} className="w-full p-4 rounded-2xl wexk-surface flex items-center justify-between text-start"><div className="flex items-center gap-3"><HelpCircle strokeWidth={1.5} className="w-4 h-4 text-[#0070F3]" /><div className="text-xs font-bold">{isAr ? "الدعم والشكاوى" : "Support & Feedback"}</div></div><ChevronLeft strokeWidth={1.5} className="w-4 h-4" /></button>
            <button onClick={handleExportData} className="w-full p-4 rounded-2xl wexk-surface flex items-center justify-between text-start"><div className="flex items-center gap-3"><Download strokeWidth={1.5} className="w-4 h-4" /><div className="text-xs font-bold">{isAr ? "تصدير بياناتي (JSON)" : "Export My Data (JSON)"}</div></div><ChevronLeft strokeWidth={1.5} className="w-4 h-4" /></button>
            <button onClick={() => setSettingsSubView("terms")} className="w-full p-4 rounded-2xl wexk-surface flex items-center justify-between text-start"><div className="flex items-center gap-3"><FileCheck strokeWidth={1.5} className="w-4 h-4" /><div className="text-xs font-bold">{t.termsTitle}</div></div><ChevronLeft strokeWidth={1.5} className="w-4 h-4" /></button>
            <button onClick={onLogout} className="w-full p-4 rounded-2xl wexk-surface flex items-center gap-3 text-rose-500"><LogOut strokeWidth={1.5} className="w-4 h-4" /><span className="text-xs font-bold">{t.logout}</span></button>
          </div>
        )}

        {settingsSubView === "support" && (
          <div className="p-5 rounded-2xl wexk-surface space-y-4">
            <div className="space-y-1">
              <div className="font-bold text-sm">{isAr ? "الدعم الفني والشكاوى" : "Support & Feedback"}</div>
              <p className="text-xs wexk-muted">
                {isAr
                  ? "أرسل اقتراحك أو بلاغك مباشرة لفريق إدارة WEXK."
                  : "Send your feedback or report directly to the WEXK team."}
              </p>
            </div>

            {supportSent ? (
              <div className="p-4 rounded-2xl mint-badge text-xs font-bold text-center">
                {isAr
                  ? "تم استلام رسالتك بنجاح! سيراجعها فريق الدعم قريباً."
                  : "Message received! Our support team will review it shortly."}
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  placeholder={isAr ? "عنوان الرسالة أو الشكوى" : "Subject"}
                  className="w-full h-11 wexk-input rounded-full px-4 text-xs select-text"
                />
                <textarea
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  placeholder={isAr ? "اكتب تفاصيل ملاحظتك هنا..." : "Describe your issue or feedback..."}
                  className="w-full h-28 wexk-input rounded-2xl p-4 text-xs resize-none select-text"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!supportMessage.trim()) return;
                    const existing = JSON.parse(localStorage.getItem("wexk_support_inbox") || "[]");
                    existing.push({
                      from: `${userName} (${userHandle})`,
                      subject: supportSubject,
                      message: supportMessage,
                      at: new Date().toISOString(),
                    });
                    localStorage.setItem("wexk_support_inbox", JSON.stringify(existing));
                    setSupportSubject("");
                    setSupportMessage("");
                    setSupportSent(true);
                  }}
                  className="w-full h-12 btn-primary text-xs flex items-center justify-center gap-2"
                >
                  <Send strokeWidth={1.8} className="w-4 h-4" />
                  <span>{isAr ? "إرسال للإدارة" : "Send to Support"}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {settingsSubView === "privacy" && (
          <div className="space-y-3">
            {[
              { key: "followersVisibility", label: isAr ? "من يرى المتابعين؟" : "Who can see your followers?" },
              { key: "postsVisibility", label: isAr ? "من يرى مشاريعك؟" : "Who can see your projects?" },
            ].map((item) => (
              <div key={item.key} className="p-4 rounded-2xl wexk-surface space-y-2">
                <div className="text-xs font-bold">{item.label}</div>
                <div className="flex gap-2">
                  {privacyOpts.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setPrivacySettings({ ...privacySettings, [item.key]: opt })}
                      className={`flex-1 py-2 rounded-full text-xs font-bold ${
                        (privacySettings as any)[item.key] === opt ? "btn-primary" : "wexk-input"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {settingsSubView === "terms" && (
          <div className="p-5 rounded-2xl wexk-surface text-xs space-y-3 leading-relaxed">
            <div className="font-bold text-sm">{t.termsTitle}</div>
            {isAr ? (
              <>
                <p><strong>1. الهوية الواقعية ومنع الانتحال:</strong> منصة WEXK مبنية على التعاون البشري الحقيقي؛ يُمنع إنشاء حسابات وهمية أو انتحال صفة أي شخص.</p>
                <p><strong>2. حصرية اسم المستخدم (@Username):</strong> يُمنح كل مستخدم اسماً فريداً يُختار مرة واحدة فقط عند التسجيل ولا يتكرر أبداً.</p>
                <p><strong>3. السيادة على البيانات:</strong> منشوراتك، جلسات تركيزك، ومحادثاتك ملكية حصرية لك.</p>
              </>
            ) : (
              <>
                <p><strong>1. Real Identity & Anti-Impersonation:</strong> WEXK is built on real human collaboration. Fake accounts or impersonation are strictly prohibited.</p>
                <p><strong>2. Unique @Username:</strong> Every builder reserves one permanent handle upon registration.</p>
                <p><strong>3. Data Sovereignty:</strong> Your posts, focus sessions, and AI workspace belong exclusively to you.</p>
              </>
            )}
          </div>
        )}

        {settingsSubView === "appearance" && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl wexk-surface flex justify-between items-center">
              <span className="text-xs font-bold">{t.languageLabel}</span>
              <div className="flex gap-2">
                <button onClick={() => setAppLang("ar")} className={`px-4 py-1.5 rounded-full text-xs font-bold ${appLang === "ar" ? "btn-primary" : "wexk-input"}`}>العربية</button>
                <button onClick={() => setAppLang("en")} className={`px-4 py-1.5 rounded-full text-xs font-bold ${appLang === "en" ? "btn-primary" : "wexk-input"}`}>English</button>
              </div>
            </div>
            <div className="p-4 rounded-2xl wexk-surface flex justify-between items-center">
              <span className="text-xs font-bold">{t.themeLabel}</span>
              <button onClick={() => setLightMode(!lightMode)} className="px-4 py-2 btn-primary text-xs flex items-center gap-2">
                {lightMode ? <Moon strokeWidth={1.5} className="w-4 h-4" /> : <Sun strokeWidth={1.5} className="w-4 h-4" />}
                <span>{lightMode ? t.switchToDark : t.switchToLight}</span>
              </button>
            </div>
          </div>
        )}

        {settingsSubView === "memory" && (
          <div className="p-4 rounded-2xl wexk-surface space-y-2.5">
            <div className="text-xs font-bold">{t.aiPersonaLabel}</div>
            <div className="grid grid-cols-2 gap-2">
              {personas.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setAiPersona(p.id as any)}
                  className={`py-2 px-3 rounded-full text-xs font-bold transition ${
                    aiPersona === p.id ? "btn-primary" : "wexk-input"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 6. محرك البحث الشامل
  if (activeTab === "search") {
    const q = searchQuery.trim().toLowerCase();
    const matchedPosts = posts.filter(
      (p) =>
        p.id !== "welcome-wexk" &&
        (!q ||
          p.content.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q) ||
          p.handle.toLowerCase().includes(q) ||
          (p.location || "").toLowerCase().includes(q))
    );

    const uniqueCreators = Array.from(
      new Map(
        posts
          .filter((p) => p.id !== "welcome-wexk")
          .filter(
            (p) =>
              !q ||
              p.author.toLowerCase().includes(q) ||
              p.handle.toLowerCase().includes(q) ||
              (p.location || "").toLowerCase().includes(q)
          )
          .map((p) => [p.handle, p])
      ).values()
    );

    return (
      <div className="min-h-screen overflow-y-auto px-4 pt-6 pb-28 space-y-4">
        <div className="flex items-center gap-2">
          <button onClick={() => setActiveTab("home")} className="p-2"><ArrowRight strokeWidth={1.5} className="w-5 h-5" /></button>
          <div className="flex-1 flex items-center gap-2 rounded-full wexk-surface px-4 py-2.5">
            <Search strokeWidth={1.5} className="w-4 h-4 wexk-muted" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? "ابحث بالاسم، @المستخدم، المدينة، أو المشروع..." : "Search people, @handle, city, or projects..."}
              className="bg-transparent text-xs w-full focus:outline-none select-text"
              autoFocus
            />
          </div>
        </div>

        {uniqueCreators.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold wexk-muted">{isAr ? "الأعضاء النشطون" : "Active Builders"}</div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {uniqueCreators.map((u) => (
                <button
                  key={u.handle}
                  onClick={() => {
                    if (onStartDirectChat) onStartDirectChat(u.author, u.handle);
                  }}
                  className="px-3.5 py-2 rounded-full wexk-surface text-xs flex items-center gap-2 shrink-0"
                >
                  <span className="font-bold">{u.author}</span>
                  <span className="text-[11px] font-mono wexk-muted" dir="ltr">{u.handle}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="divide-y wexk-divider">
          {matchedPosts.length > 0 ? (
            matchedPosts.map((p) => (
              <div key={p.id} className="py-4 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs">{p.author}</span>
                  <span className="text-[11px] font-mono wexk-muted" dir="ltr">{p.handle}</span>
                  {p.location && <span className="text-[11px] text-[#0070F3]">• {p.location}</span>}
                </div>
                <p className="text-xs leading-relaxed wexk-muted">{p.content}</p>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-xs wexk-muted">
              {isAr ? "لا توجد نتائج مطابقة لبحثك." : "No matching results found."}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 7. مركز التنبيهات الحية
  return (
    <div className="min-h-screen overflow-y-auto px-4 pt-6 pb-28 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setActiveTab("home")} className="p-2"><ArrowRight strokeWidth={1.5} className="w-5 h-5" /></button>
          <span className="font-bold text-sm">{t.alerts}</span>
        </div>
        <button onClick={() => setNotifCleared(true)} className="text-xs font-bold text-[#0070F3]">
          {notifCleared ? (isAr ? "مقروء" : "Read") : isAr ? "تحديد الكل كمقروء" : "Mark all read"}
        </button>
      </div>

      <div className="flex gap-2">
        {[
          { id: "all", label: isAr ? "الكل" : "All" },
          { id: "projects", label: isAr ? "المشاريع" : "Projects" },
          { id: "mentions", label: isAr ? "الإشارات" : "Mentions" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setNotifFilter(tab.id as any)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold ${
              notifFilter === tab.id ? "btn-primary" : "wexk-surface wexk-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={`divide-y wexk-divider ${notifCleared ? "opacity-50" : ""}`}>
        {notifications.length > 0 ? (
          notifications.map((n) => (
            <div key={n.id} className="py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Bell strokeWidth={1.5} className="w-4 h-4 text-[#0070F3] shrink-0" />
                <div className="text-xs leading-relaxed">{n.text}</div>
              </div>
              <span className="text-[10px] wexk-muted shrink-0">{n.time}</span>
            </div>
          ))
        ) : (
          <div className="py-4 flex items-center gap-3">
            <Bell strokeWidth={1.5} className="w-4 h-4 wexk-muted shrink-0" />
            <div className="text-xs leading-relaxed">
              {isAr
                ? "ستصلك هنا تنبيهات التعليقات، الردود، وطلبات الانضمام في مدينتك."
                : "Comments, replies, and local meetup alerts will appear here."}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
