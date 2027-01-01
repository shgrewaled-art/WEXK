"use client";

import React, { useState } from "react";
import {
  Plus, MessageCircle, MoreHorizontal, Radio, MapPin,
  Share2, Video, Users, Check, Eye
} from "lucide-react";
import { BadgeType, Post, StoryItem, TabType } from "../app/wexk-data";
import { Lang } from "../app/wexk-i18n";

interface HomeFeedProps {
  lang: Lang;
  lightMode: boolean;
  userName: string;
  userHandle: string;
  userCity?: string;
  userAvatar: string | null;
  posts: Post[];
  stories: StoryItem[];
  followedHandles: Record<string, boolean>;
  onToggleFollow: (handle: string) => void;
  onToggleLike: (id: string) => void;
  onToggleRepost: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onOpenComments: (post: Post) => void;
  onOpenMenu: (post: Post) => void;
  onOpenComposer: (defaultCategory?: "all" | "inperson" | "online") => void;
  onSelectMedia: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddStoryFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenStoryGroup: (group: StoryItem[]) => void;
  onOpenVideo: (post: Post) => void;
  onOpenDeepReader: (post: Post) => void;
  onConvertToRoom: (projectTitle: string) => void;
  onViewUser: (author: string, handle: string, badge: BadgeType) => void;
  onStartDirectChat?: (partnerName: string, partnerHandle: string) => void;
  onJoinLiveStream?: (post: Post) => void;
  onSharePostInternal?: (post: Post) => void;
  renderBadge: (b: BadgeType) => React.ReactNode;
  setActiveTab: (t: TabType) => void;
}

export function formatDynamicTime(createdAt?: number, fallbackTime?: string, isAr = true): string {
  if (!createdAt) return fallbackTime || (isAr ? "الآن" : "Now");
  const diffSec = Math.max(0, Math.floor((Date.now() - createdAt) / 1000));
  if (diffSec < 60) return isAr ? "الآن" : "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return isAr ? `منذ ${mins} د` : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return isAr ? `منذ ${hours} س` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return isAr ? `منذ ${days} ي` : `${days}d ago`;
}

// خوارزمية اكتشاف الدولة/المنطقة لربط أبناء البلد الواحد ببعضهم تلقائياً
function detectRegionGroup(loc: string): string {
  const s = (loc || "").toLowerCase();
  if (/سوريا|دمشق|كفر بطنا|ريف دمشق|حلب|حمص|حماة|اللاذقية|طرطوس|درعا|السويداء|إدلب|دير الزور|syria|damascus|aleppo|homs/.test(s)) return "syria";
  if (/لبنان|بيروت|طرابلس|صيدا|lebanon|beirut/.test(s)) return "lebanon";
  if (/الأردن|عمان|إربد|jordan|amman/.test(s)) return "jordan";
  if (/السعودية|الرياض|جدة|saudi|riyadh|jeddah/.test(s)) return "ksa";
  if (/مصر|القاهرة|الإسكندرية|egypt|cairo/.test(s)) return "egypt";
  return s.trim();
}

export function HomeFeed({
  lang, userName, userHandle, userCity = "", userAvatar, posts,
  onOpenComments, onOpenMenu, onOpenComposer, onViewUser, onStartDirectChat, onJoinLiveStream, onSharePostInternal, setActiveTab
}: HomeFeedProps) {
  const isAr = lang === "ar";
  const [feedTab, setFeedTab] = useState<"all" | "nearby" | "inperson" | "online">("all");
  const [shareMenuPost, setShareMenuPost] = useState<Post | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const userRegion = detectRegionGroup(userCity);

  const isSameRegionOrCity = (loc?: string) => {
    if (!userCity.trim() || !loc) return false;
    const targetRegion = detectRegionGroup(loc);
    if (userRegion && targetRegion && userRegion === targetRegion) return true;
    return loc.toLowerCase().includes(userCity.trim().toLowerCase());
  };

  const realUserPosts = posts
    .filter((p) => p.id !== "welcome-wexk" && !p.content.includes("تحديث الصورة الشخصية"))
    .filter((p) => {
      const cat = (p as any).sessionMode || "all";
      if (feedTab === "inperson") return cat === "inperson";
      if (feedTab === "online") return cat === "online";
      if (feedTab === "nearby" && userCity.trim()) {
        return isSameRegionOrCity(p.location);
      }
      return true;
    })
    .sort((a, b) => {
      const aNear = isSameRegionOrCity(a.location) ? 1 : 0;
      const bNear = isSameRegionOrCity(b.location) ? 1 : 0;
      if (aNear !== bNear) return bNear - aNear;
      return ((b as any).createdAt || 0) - ((a as any).createdAt || 0);
    });

  // الرادار الأخضر للأشخاص في نفس البلد/المدينة
  const nearbyActiveUsers = Array.from(
    new Map(
      posts
        .filter((p) => p.handle !== userHandle && p.id !== "welcome-wexk")
        .filter((p) => !userCity.trim() || isSameRegionOrCity(p.location))
        .map((p) => [p.handle, p])
    ).values()
  );

  const handleExternalShare = async (post: Post) => {
    const shareUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/?post=${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${post.author} | WEXK`,
          text: post.content,
          url: shareUrl,
        });
        setShareMenuPost(null);
        return;
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(`${post.content}\n${shareUrl}`);
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {}
    setShareMenuPost(null);
  };

  return (
    <div className="min-h-screen overflow-y-auto overflow-x-hidden pb-28">
      {/* 1. التبويبات العلوية: الكل | قريب مني | حضوري | أونلاين */}
      <div className="grid grid-cols-4 border-b wexk-divider">
        {[
          { id: "all", label: isAr ? "الكل" : "All" },
          { id: "nearby", label: isAr ? "قريب مني" : "Nearby" },
          { id: "inperson", label: isAr ? "حضوري" : "In-Person" },
          { id: "online", label: isAr ? "أونلاين" : "Online" },
        ].map((tab) => {
          const active = feedTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFeedTab(tab.id as any)}
              className={`py-3 text-xs font-bold relative transition ${active ? "" : "wexk-muted"}`}
            >
              <span>{tab.label}</span>
              {active && (
                <span className="w-10 h-[2.5px] rounded-full bg-[#0070F3] absolute bottom-0 left-1/2 -translate-x-1/2" />
              )}
            </button>
          );
        })}
      </div>

      {/* شريط البث المباشر والدروس في تبويب أونلاين */}
      {feedTab === "online" && (
        <div className="px-4 py-3 border-b wexk-divider flex items-center justify-between gap-3 bg-[#0070F3]/10">
          <div className="text-xs">
            <div className="font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>{isAr ? "جلسات البث والدروس المباشرة" : "Live Online Sessions"}</span>
            </div>
            <p className="text-[11px] wexk-muted">
              {isAr ? "افتح الكاميرا وابدأ درساً مباشراً ليراه الجميع." : "Start a live camera stream now."}
            </p>
          </div>
          <button
            onClick={() => onOpenComposer("online")}
            className="px-4 py-2 btn-primary text-xs shrink-0 flex items-center gap-1.5"
          >
            <Video strokeWidth={1.8} className="w-3.5 h-3.5" />
            <span>{isAr ? "افتح أونلاين" : "Go Live"}</span>
          </button>
        </div>
      )}

      {/* 2. شريط Live Radar النظيف لأبناء مدينتك وبلدك */}
      <div className="px-4 py-3.5 border-b wexk-divider space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium wexk-muted">
            {isAr ? "المتواجدون بالقرب منك" : "Builders in your area"}
          </span>
          <div className="flex items-center gap-1.5 font-bold text-[#10B981]">
            <span>{userCity ? `${userCity} • Live Radar` : "Live Radar"}</span>
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
          </div>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto px-2 py-1.5">
          <button
            onClick={() => onViewUser(userName, userHandle, "blue")}
            className="flex flex-col items-center gap-1.5 shrink-0"
          >
            <div className="w-14 h-14 rounded-full p-[2.5px] ring-2 ring-[#10B981]">
              <div className="w-full h-full rounded-full wexk-surface flex items-center justify-center text-sm font-bold overflow-hidden">
                {userAvatar ? (
                  <img src={userAvatar} alt="me" className="w-full h-full object-cover" />
                ) : (
                  userName[0] || "W"
                )}
              </div>
            </div>
            <div className="text-center">
              <div className="text-[11px] font-bold leading-tight">{userName}</div>
              <div className="text-[10px] text-[#10B981]">{userCity || (isAr ? "متصل" : "Online")}</div>
            </div>
          </button>

          {nearbyActiveUsers.map((u) => (
            <button
              key={u.handle}
              onClick={() => onViewUser(u.author, u.handle, u.badge)}
              className="flex flex-col items-center gap-1.5 shrink-0"
            >
              <div className="w-14 h-14 rounded-full p-[2.5px] ring-2 ring-[#10B981]">
                <div className="w-full h-full rounded-full wexk-surface flex items-center justify-center text-sm font-bold overflow-hidden">
                  {(u as any).authorAvatar ? (
                    <img src={(u as any).authorAvatar} alt={u.author} className="w-full h-full object-cover" />
                  ) : (
                    u.author[0]
                  )}
                </div>
              </div>
              <div className="text-center">
                <div className="text-[11px] font-bold leading-tight">{u.author}</div>
                <div className="text-[10px] text-[#10B981]">{u.location || (isAr ? "متصل" : "Online")}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. المنشورات والجلسات الحقيقية */}
      <div className="divide-y wexk-divider">
        {realUserPosts.length > 0 ? (
          realUserPosts.map((post) => {
            const hasValidMedia =
              post.mediaUrl &&
              (post.mediaUrl.startsWith("blob:") || post.mediaUrl.startsWith("http") || post.mediaUrl.startsWith("data:"));
            const displayAvatar = post.handle === userHandle ? userAvatar : (post as any).authorAvatar;
            const sessionMode = (post as any).sessionMode;
            const isLiveStream = sessionMode === "online";
            const dynamicTime = formatDynamicTime((post as any).createdAt, post.time, isAr);

            return (
              <article key={post.id} className="px-4 py-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    onClick={() => onViewUser(post.author, post.handle, post.badge)}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full wexk-surface flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
                      {displayAvatar ? (
                        <img src={displayAvatar} alt={post.author} className="w-full h-full object-cover" />
                      ) : (
                        post.author[0]
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm">{post.author}</span>
                        <span className="text-xs font-mono wexk-muted" dir="ltr">{post.handle}</span>
                        <span className="text-xs wexk-muted">• {dynamicTime}</span>
                        {isLiveStream && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold animate-pulse">
                            LIVE
                          </span>
                        )}
                        {sessionMode === "inperson" && (
                          <span className="px-2 py-0.5 rounded-full mint-badge text-[10px] font-bold">
                            {isAr ? "حضوري" : "In-Person"}
                          </span>
                        )}
                      </div>
                      {post.location && (
                        <div className="text-xs flex items-center gap-1 mt-0.5 wexk-muted">
                          <MapPin strokeWidth={1.5} className="w-3.5 h-3.5 text-[#0070F3]" />
                          <span>{post.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button onClick={() => onOpenMenu(post)} className="p-1 wexk-muted">
                    <MoreHorizontal strokeWidth={1.5} className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-[15px] leading-relaxed whitespace-pre-line">{post.content}</p>

                {/* بطاقة معاينة البث المباشر التفاعلية */}
                {isLiveStream && (
                  <div
                    onClick={() => onJoinLiveStream && onJoinLiveStream(post)}
                    className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/70 via-zinc-900 to-black border border-rose-500/35 flex items-center justify-between cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                        <span>{isAr ? "بث مباشر جاري الآن" : "Live Stream in Progress"}</span>
                      </div>
                      <div className="text-[11px] text-zinc-300 flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isAr ? `${post.views || 1} مشاهد الآن • اضغط للمشاهدة` : `${post.views || 1} watching • Tap to join`}</span>
                      </div>
                    </div>
                    <span className="px-4 py-2 rounded-full bg-rose-600 text-white text-xs font-bold">
                      {isAr ? "دخول البث" : "Watch Live"}
                    </span>
                  </div>
                )}

                {hasValidMedia && (
                  <div>
                    {post.mediaType === "video" ? (
                      <video src={post.mediaUrl} controls className="w-full max-h-80 rounded-2xl bg-black" />
                    ) : (
                      <img src={post.mediaUrl} alt="media" className="w-full max-h-80 rounded-2xl object-cover" />
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 gap-2">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => onOpenComments(post)}
                      className="text-xs flex items-center gap-1.5 wexk-muted"
                    >
                      <MessageCircle strokeWidth={1.5} className="w-4 h-4" />
                      <span>{isAr ? "نقاش" : "Discuss"} ({post.comments.length})</span>
                    </button>

                    <button
                      onClick={() => setShareMenuPost(post)}
                      className="text-xs flex items-center gap-1.5 wexk-muted"
                    >
                      {copiedId === post.id ? <Check strokeWidth={2} className="w-4 h-4 text-[#10B981]" /> : <Share2 strokeWidth={1.5} className="w-4 h-4" />}
                      <span>{copiedId === post.id ? (isAr ? "نُسخ" : "Copied") : isAr ? "مشاركة" : "Share"}</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      if (isLiveStream && onJoinLiveStream) onJoinLiveStream(post);
                      else if (onStartDirectChat) onStartDirectChat(post.author, post.handle);
                      else setActiveTab("messages");
                    }}
                    className="btn-contrast px-4 py-1.5 text-xs inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Radio strokeWidth={1.8} className="w-3.5 h-3.5" />
                    <span>{isLiveStream ? (isAr ? "دخول البث" : "Enter Live") : isAr ? "انضم للجلسة" : "Join Session"}</span>
                  </button>
                </div>
              </article>
            );
          })
        ) : (
          <div className="px-6 py-16 text-center space-y-3">
            <p className="text-sm font-bold">
              {feedTab === "online"
                ? isAr ? "لا توجد جلسات أونلاين مباشرة الآن" : "No live online sessions right now"
                : isAr ? "الساحة جاهزة لانطلاقتك الأولى" : "Your feed is ready for your first build"}
            </p>
            <p className="text-xs wexk-muted leading-relaxed">
              {isAr
                ? "اضغط على زر (+) بالأسفل لمشاركة مشروعك أو بدء جلسة حضورية أو بث مباشر أونلاين."
                : "Tap (+) below to share your project or start an in-person / online session."}
            </p>
          </div>
        )}
      </div>

      {shareMenuPost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center" onClick={() => setShareMenuPost(null)}>
          <div className="w-full max-w-md wexk-surface border-t rounded-t-[28px] p-6 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 bg-zinc-500/40 rounded-full mx-auto mb-2" />
            <div className="text-sm font-bold text-center">{isAr ? "مشاركة المنشور" : "Share Post"}</div>
            <button
              onClick={() => {
                if (onSharePostInternal) onSharePostInternal(shareMenuPost);
                setShareMenuPost(null);
              }}
              className="w-full py-3 rounded-full wexk-input text-xs font-bold flex items-center justify-center gap-2"
            >
              <Users strokeWidth={1.6} className="w-4 h-4 text-[#0070F3]" />
              <span>{isAr ? "إعادة نشر داخل WEXK" : "Repost inside WEXK"}</span>
            </button>
            <button
              onClick={() => handleExternalShare(shareMenuPost)}
              className="w-full py-3 rounded-full btn-primary text-xs font-bold flex items-center justify-center gap-2"
            >
              <Share2 strokeWidth={1.6} className="w-4 h-4" />
              <span>{isAr ? "مشاركة خارج التطبيق" : "Share Outside App"}</span>
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => onOpenComposer()}
        className="fixed bottom-22 left-5 z-20 w-13 h-13 rounded-full btn-contrast shadow-2xl flex items-center justify-center active:scale-95 transition"
        aria-label="New Post"
      >
        <Plus strokeWidth={2} className="w-6 h-6" />
      </button>
    </div>
  );
}
