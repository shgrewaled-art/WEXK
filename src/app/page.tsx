"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Home, Sparkles, Target, MessageCircle, Search, Bell, ArrowRight,
  X, Pin, Edit3, Trash2, MapPin, Image as ImageIcon, Globe, User,
  CornerDownLeft, Video, Radio, SwitchCamera, Eye, Send
} from "lucide-react";
import { BadgeType, Post, StoryItem, INITIAL_POSTS, INITIAL_STORIES } from "./wexk-data";
import { TRANSLATIONS, Lang } from "./wexk-i18n";
import { HomeFeed } from "../components/HomeFeed";
import { SecondaryViews } from "./wexk-views";
import { WexkWordmark } from "../components/WexkLogo3D";
import { CosmicAuth, AuthUserData } from "../components/CosmicAuth";
import { PhotoEditorModal } from "../components/PhotoEditorModal";
import { askWexkAI } from "../lib/ask-ai";
import { wexkCloud } from "../lib/supabase";

type MainNavTab = "home" | "messages" | "field" | "studio" | "profile" | "notifications" | "search" | "settings" | "majalis";

export default function WEXKPlatform() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [city, setCity] = useState("");
  const [activeTab, setActiveTab] = useState<MainNavTab>("home");
  const [viewedUser, setViewedUser] = useState<{ author: string; handle: string; badge: BadgeType } | null>(null);
  const [chatPartner, setChatPartner] = useState<{ name: string; handle: string } | null>(null);

  const [appLang, setAppLang] = useState<Lang>("ar");
  const [lightMode, setLightMode] = useState(false);
  const [badgeInfoModal, setBadgeInfoModal] = useState<{ title: string; desc: string } | null>(null);
  const [readingPost, setReadingPost] = useState<Post | null>(null);

  const [userName, setUserName] = useState("");
  const [userHandle, setUserHandle] = useState("");
  const [isFounder, setIsFounder] = useState(false);
  const [userSkills, setUserSkills] = useState<string[]>([]);
  const [completedSessionsCount, setCompletedSessionsCount] = useState(0);
  const [userBio, setUserBio] = useState("");
  const [userLink, setUserLink] = useState("");
  const [userAvatar, setUserAvatar] = useState<string | null>(null);

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postType, setPostType] = useState<"inperson" | "online" | "summary">("inperson");
  const [postDraft, setPostDraft] = useState("");
  const [draftMediaUrl, setDraftMediaUrl] = useState<string | null>(null);
  const [draftMediaType, setDraftMediaType] = useState<"image" | "video">("image");
  const [rawPostImageToCrop, setRawPostImageToCrop] = useState<string | null>(null);
  const [draftLocation, setDraftLocation] = useState("");
  const [replyAudience, setReplyAudience] = useState<"all" | "following" | "verified">("all");
  const [aiPolishing, setAiPolishing] = useState(false);

  const [activeLiveRoom, setActiveLiveRoom] = useState<{
    postId: string;
    hostName: string;
    hostHandle: string;
    title: string;
    isHost: boolean;
  } | null>(null);
  const [liveFacingMode, setLiveFacingMode] = useState<"user" | "environment">("user");
  const [liveCommentInput, setLiveCommentInput] = useState("");
  const [liveComments, setLiveComments] = useState<{ id: string; author: string; text: string }[]>([]);
  const [liveViewersList, setLiveViewersList] = useState<string[]>([]);
  const [showViewersModal, setShowViewersModal] = useState(false);
  const broadcastVideoRef = useRef<HTMLVideoElement | null>(null);
  const broadcastStreamRef = useRef<MediaStream | null>(null);

  const [followedHandles, setFollowedHandles] = useState<Record<string, boolean>>({});
  const [activeMenuPost, setActiveMenuPost] = useState<Post | null>(null);
  const [selectedPostComments, setSelectedPostComments] = useState<Post | null>(null);
  const [replyTargetAuthor, setReplyTargetAuthor] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const [fullScreenVideo, setFullScreenVideo] = useState<Post | null>(null);
  const [videoSpeed, setVideoSpeed] = useState<number>(1);
  const [watchHistory, setWatchHistory] = useState<{ title: string; time: string }[]>([]);
  const [notifications, setNotifications] = useState<{ id: string; text: string; time: string }[]>([]);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(false);

  const [stories, setStories] = useState<StoryItem[]>(INITIAL_STORIES);
  const [posts, setPosts] = useState<Post[]>(() => {
    if (typeof window === "undefined") return INITIAL_POSTS;
    try {
      const savedPosts = localStorage.getItem("wexk_posts_2027");
      return savedPosts ? JSON.parse(savedPosts) : INITIAL_POSTS;
    } catch {
      return INITIAL_POSTS;
    }
  });

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      const sysLang = navigator.language.toLowerCase();
      setAppLang(sysLang.startsWith("ar") ? "ar" : "en");
    }
  }, []);

  // مزامنة المنشورات والتعليقات مع السحابة كل 4 ثوانٍ
  useEffect(() => {
    if (!isAuthenticated) return;
    const syncCloudPosts = async () => {
      const cloudRows = await wexkCloud.fetchAllPosts();
      if (Array.isArray(cloudRows) && cloudRows.length > 0) {
        const mapped: any[] = cloudRows.map((r: any) => ({
          id: r.id,
          author: r.author,
          handle: r.handle,
          authorAvatar: r.author_avatar,
          sessionMode: r.session_mode,
          createdAt: Number(r.created_at) || Date.now(),
          badge: "blue",
          time: "الآن",
          content: r.content,
          mediaUrl: r.media_url,
          mediaType: r.media_type,
          location: r.location,
          views: r.views || 1,
          likes: r.likes || 0,
          liked: false,
          reposts: 0,
          reposted: false,
          bookmarked: false,
          aiSummary: "",
          comments: Array.isArray(r.comments) ? r.comments : [],
        }));
        setPosts(mapped);
        try {
          localStorage.setItem("wexk_posts_2027", JSON.stringify(mapped));
        } catch {}
      }
    };
    syncCloudPosts();
    const interval = setInterval(syncCloudPosts, 4000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!activeLiveRoom || !activeLiveRoom.isHost) {
      if (broadcastStreamRef.current) {
        broadcastStreamRef.current.getTracks().forEach((tr) => tr.stop());
        broadcastStreamRef.current = null;
      }
      return;
    }
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: liveFacingMode }, audio: true })
      .then((stream) => {
        if (broadcastStreamRef.current) broadcastStreamRef.current.getTracks().forEach((tr) => tr.stop());
        broadcastStreamRef.current = stream;
        if (broadcastVideoRef.current) broadcastVideoRef.current.srcObject = stream;
      })
      .catch(() => {});
  }, [activeLiveRoom, liveFacingMode]);

  const updatePosts = (updater: (prev: Post[]) => Post[]) => {
    setPosts((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem("wexk_posts_2027", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const pushNotification = (text: string) => {
    setNotifications((prev) => [{ id: Date.now().toString(), text, time: appLang === "ar" ? "الآن" : "Now" }, ...prev]);
    setHasUnreadNotif(true);
  };

  const handleAuthSuccess = (data: AuthUserData) => {
    setUserName(data.userName);
    setUserHandle(data.userHandle);
    setIsFounder(!!data.isFounder);
    setUserSkills(data.selectedSkills || []);
    setCity(data.city);
    if (data.detectedLang) setAppLang(data.detectedLang);
    if (data.primaryGoal) setUserBio(data.primaryGoal);
    setIsAuthenticated(true);

    wexkCloud.upsertUser({
      handle: data.userHandle,
      user_name: data.userName,
      email: data.email || `${data.userHandle.replace("@", "")}@wexk.app`,
      city: data.city,
      skills: data.selectedSkills || [],
      bio: data.primaryGoal || "",
      is_founder: !!data.isFounder,
    });
  };

  if (!isAuthenticated) {
    return <CosmicAuth lightMode={lightMode} onSuccess={handleAuthSuccess} />;
  }

  const isAr = appLang === "ar";
  const t = TRANSLATIONS[appLang];

  const renderVerifiedBadge = (badge: BadgeType, onClick?: () => void) => {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onClick) onClick();
          else setBadgeInfoModal({ title: isAr ? "عضو موثّق في WEXK" : "Verified WEXK Builder", desc: isAr ? "هوية موثقة وسجل إنجاز نشط." : "Verified identity and active build history." });
        }}
        className="inline-flex items-center hover:scale-110 transition"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-[#0070F3]" fill="currentColor">
          <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z" />
        </svg>
      </button>
    );
  };

  const toggleLike = (id: string) => updatePosts((prev) => prev.map((p) => (p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p)));
  const toggleRepost = (id: string) => updatePosts((prev) => prev.map((p) => (p.id === id ? { ...p, reposted: !p.reposted, reposts: p.reposted ? p.reposts - 1 : p.reposts + 1 } : p)));
  const toggleBookmark = (id: string) => updatePosts((prev) => prev.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p)));

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVid = file.type.startsWith("video");
    setDraftMediaType(isVid ? "video" : "image");
    if (isVid) {
      setDraftMediaUrl(URL.createObjectURL(file));
      setIsComposerOpen(true);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setRawPostImageToCrop(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePost = () => {
    if (!postDraft.trim() && !draftMediaUrl) return;
    if (editingPostId) {
      updatePosts((prev) => prev.map((p) => (p.id === editingPostId ? { ...p, content: postDraft, mediaUrl: draftMediaUrl || p.mediaUrl, location: draftLocation || city } : p)));
      setEditingPostId(null);
    } else {
      const newPost: any = {
        id: `post-${Date.now()}`,
        author: userName,
        handle: userHandle,
        authorAvatar: userAvatar,
        sessionMode: postType,
        createdAt: Date.now(),
        badge: "blue",
        time: isAr ? "الآن" : "Just now",
        content: postDraft,
        mediaUrl: draftMediaUrl || undefined,
        mediaType: draftMediaUrl ? draftMediaType : undefined,
        location: draftLocation || city || undefined,
        views: 1,
        likes: 0,
        liked: false,
        reposts: 0,
        reposted: false,
        bookmarked: false,
        aiSummary: "",
        comments: [],
      };
      updatePosts((prev) => [newPost, ...prev]);
      wexkCloud.upsertPost(newPost);
      pushNotification(
        isAr
          ? `تم نشر ${postType === "online" ? "جلسة أونلاين مباشرة" : "منشورك"} في ${draftLocation || city || "WEXK"}`
          : `Published your ${postType === "online" ? "live online session" : "post"}`
      );
    }
    setPostDraft("");
    setDraftMediaUrl(null);
    setDraftLocation("");
    setIsComposerOpen(false);
  };

  const handleStartLiveCameraStream = () => {
    const title = postDraft.trim() || (isAr ? "جلسة بث مباشر أونلاين" : "Live Online Session");
    const liveId = `live-${Date.now()}`;
    const livePost: any = {
      id: liveId,
      author: userName,
      handle: userHandle,
      authorAvatar: userAvatar,
      sessionMode: "online",
      createdAt: Date.now(),
      badge: "blue",
      time: isAr ? "مباشر الآن" : "LIVE NOW",
      content: title,
      location: city || undefined,
      views: 1,
      likes: 0,
      liked: false,
      reposts: 0,
      reposted: false,
      bookmarked: false,
      aiSummary: "",
      comments: [],
    };
    updatePosts((prev) => [livePost, ...prev]);
    wexkCloud.upsertPost(livePost);
    setLiveViewersList([`${userName} (${userHandle})`]);
    setLiveComments([]);
    setActiveLiveRoom({
      postId: liveId,
      hostName: userName,
      hostHandle: userHandle,
      title,
      isHost: true,
    });
    setPostDraft("");
    setIsComposerOpen(false);
    pushNotification(isAr ? `بدأت بثاً مباشراً بالكاميرا: ${title}` : `Started live camera stream: ${title}`);
  };

  const handleJoinLiveStreamRoom = (post: Post) => {
    const isHost = post.handle === userHandle;
    updatePosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, views: (p.views || 1) + (isHost ? 0 : 1) } : p))
    );
    setLiveViewersList((prev) => {
      const meLabel = `${userName} (${userHandle})`;
      const hostLabel = `${post.author} (${post.handle})`;
      return Array.from(new Set([hostLabel, meLabel, ...prev]));
    });
    setLiveComments([]);
    setActiveLiveRoom({
      postId: post.id,
      hostName: post.author,
      hostHandle: post.handle,
      title: post.content,
      isHost,
    });
  };

  const navItems: { id: MainNavTab; label: string; icon: any }[] = [
    { id: "home", label: isAr ? "الرئيسية" : "Home", icon: Home },
    { id: "messages", label: isAr ? "الرسائل" : "Messages", icon: MessageCircle },
    { id: "studio", label: isAr ? "التركيز" : "Focus", icon: Target },
    { id: "profile", label: isAr ? "حسابي" : "Profile", icon: User },
  ];
    return (
    <div dir={isAr ? "rtl" : "ltr"} className={`min-h-screen relative app-shell select-none ${lightMode ? "theme-light" : ""}`}>
      <div className="max-w-6xl mx-auto md:grid md:grid-cols-12 min-h-screen">
        {/* القائمة الجانبية لسطح المكتب */}
        <aside className="hidden md:flex md:col-span-3 flex-col justify-between p-5 border-l wexk-divider sticky top-0 h-screen">
          <div className="space-y-6">
            <div className="px-2">
              <WexkWordmark lightMode={lightMode} />
            </div>

            <nav className="space-y-1.5">
              {[
                ...navItems,
                { id: "search" as MainNavTab, label: t.search, icon: Search },
                { id: "notifications" as MainNavTab, label: t.alerts, icon: Bell },
              ].map((nav) => {
                const Icon = nav.icon;
                const active = activeTab === nav.id;
                return (
                  <button
                    key={nav.id}
                    onClick={() => {
                      if (nav.id === "profile") setViewedUser(null);
                      if (nav.id === "messages") setChatPartner(null);
                      if (nav.id === "notifications") setHasUnreadNotif(false);
                      setActiveTab(nav.id);
                    }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-sm font-bold transition ${
                      active ? "bg-[#0070F3] text-white" : "wexk-muted hover:opacity-100"
                    }`}
                  >
                    <Icon strokeWidth={1.5} className="w-5 h-5" />
                    <span>{nav.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            onClick={() => {
              setViewedUser(null);
              setActiveTab("profile");
            }}
            className="flex items-center gap-3 p-3 rounded-full wexk-surface transition text-start"
          >
            <div className="w-9 h-9 rounded-full wexk-input flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
              {userAvatar ? <img src={userAvatar} alt="avatar" className="w-full h-full object-cover" /> : (userName[0] || "W")}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-bold truncate">{userName}</div>
              <div className="text-xs wexk-muted truncate font-mono" dir="ltr">{userHandle}</div>
            </div>
          </button>
        </aside>

        {/* المحتوى الرئيسي */}
        <main className="md:col-span-9 max-w-2xl w-full mx-auto">
          {/* الشريط العلوي الزجاجي للهاتف */}
          <header className="md:hidden sticky top-0 z-30 glass-navbar px-4 h-14 flex items-center justify-between">
            <button onClick={() => setActiveTab("search")} className="p-2 rounded-full">
              <Search strokeWidth={1.5} className="w-5 h-5" />
            </button>

            <div onClick={() => setActiveTab("home")} className="cursor-pointer">
              <WexkWordmark lightMode={lightMode} />
            </div>

            <button
              onClick={() => {
                setHasUnreadNotif(false);
                setActiveTab("notifications");
              }}
              className="p-2 rounded-full relative"
            >
              <Bell strokeWidth={1.5} className="w-5 h-5" />
              {hasUnreadNotif && (
                <span className="w-2 h-2 rounded-full bg-[#0070F3] absolute top-2 right-2" />
              )}
            </button>
          </header>

          {activeTab === "home" ? (
            <HomeFeed
              lang={appLang}
              lightMode={lightMode}
              userName={userName}
              userHandle={userHandle}
              userCity={city}
              userAvatar={userAvatar}
              posts={posts}
              stories={stories}
              followedHandles={followedHandles}
              onToggleFollow={(h) => setFollowedHandles({ ...followedHandles, [h]: !followedHandles[h] })}
              onToggleLike={toggleLike}
              onToggleRepost={toggleRepost}
              onToggleBookmark={toggleBookmark}
              onOpenComments={(p) => {
                setReplyTargetAuthor(null);
                setSelectedPostComments(p);
              }}
              onOpenMenu={(p) => setActiveMenuPost(p)}
              onOpenComposer={(defaultMode) => {
                setEditingPostId(null);
                if (defaultMode === "online") setPostType("online");
                else if (defaultMode === "inperson") setPostType("inperson");
                setIsComposerOpen(true);
              }}
              onSelectMedia={handleMediaSelect}
              onAddStoryFile={() => {}}
              onOpenStoryGroup={() => {}}
              onOpenVideo={(p) => {
                setFullScreenVideo(p);
                setWatchHistory([{ title: p.content.slice(0, 35) || "Video", time: "Now" }, ...watchHistory]);
              }}
              onOpenDeepReader={(p) => setReadingPost(p)}
              onConvertToRoom={() => setActiveTab("messages")}
              onViewUser={(author, handle, badge) => {
                setViewedUser({ author, handle, badge });
                setActiveTab("profile");
              }}
              onStartDirectChat={(name, handle) => {
                setChatPartner({ name, handle });
                setActiveTab("messages");
              }}
              onJoinLiveStream={handleJoinLiveStreamRoom}
              onSharePostInternal={(sharedPost) => {
                const repostObj: any = {
                  ...sharedPost,
                  id: `repost-${Date.now()}`,
                  author: userName,
                  handle: userHandle,
                  authorAvatar: userAvatar,
                  createdAt: Date.now(),
                  time: isAr ? "الآن" : "Just now",
                  content: `${isAr ? "مُعاد نشره من" : "Reposted from"} ${sharedPost.author}:\n${sharedPost.content}`,
                };
                updatePosts((prev) => [repostObj, ...prev]);
                wexkCloud.upsertPost(repostObj);
                pushNotification(isAr ? "تمت إعادة نشر المنشور على صفحتك" : "Post reposted to your feed");
              }}
              renderBadge={renderVerifiedBadge}
              setActiveTab={(t) => setActiveTab(t as MainNavTab)}
            />
          ) : (
            <SecondaryViews
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              city={city}
              userName={userName}
              setUserName={setUserName}
              userHandle={userHandle}
              isFounder={isFounder}
              userSkills={userSkills}
              setUserSkills={setUserSkills}
              completedSessionsCount={completedSessionsCount}
              onIncrementSessions={() => setCompletedSessionsCount((c) => c + 1)}
              userBio={userBio}
              setUserBio={setUserBio}
              userLink={userLink}
              setUserLink={setUserLink}
              userAvatar={userAvatar}
              setUserAvatar={(newAv) => {
                setUserAvatar(newAv);
                wexkCloud.upsertUser({
                  handle: userHandle,
                  user_name: userName,
                  email: `${userHandle.replace("@", "")}@wexk.app`,
                  city,
                  skills: userSkills,
                  bio: userBio,
                  avatar_url: newAv,
                  is_founder: isFounder,
                });
              }}
              posts={posts}
              notifications={notifications}
              onToggleLike={toggleLike}
              onToggleRepost={toggleRepost}
              onToggleBookmark={toggleBookmark}
              onOpenComments={(p) => {
                setReplyTargetAuthor(null);
                setSelectedPostComments(p);
              }}
              onOpenMenu={(p) => setActiveMenuPost(p)}
              onPublishAvatarPost={() => {}}
              onAddStory={(st) => setStories([st, ...stories])}
              onOpenComposer={() => {
                setEditingPostId(null);
                setIsComposerOpen(true);
              }}
              onShareMajlisToFeed={(majlisName, inviteUrl) => {
                const invitePost: any = {
                  id: `majlis-invite-${Date.now()}`,
                  author: userName,
                  handle: userHandle,
                  authorAvatar: userAvatar,
                  sessionMode: "online",
                  createdAt: Date.now(),
                  badge: "blue",
                  time: isAr ? "الآن" : "Just now",
                  content: isAr
                    ? `دعوة للانضمام إلى مجلس: ${majlisName}\nاضغط على (انضم للجلسة) للدخول مباشرة.\n${inviteUrl}`
                    : `Join our Majlis: ${majlisName}\nTap (Join Session) to enter.\n${inviteUrl}`,
                  location: city || undefined,
                  views: 1,
                  likes: 0,
                  liked: false,
                  reposts: 0,
                  reposted: false,
                  bookmarked: false,
                  aiSummary: "",
                  comments: [],
                };
                updatePosts((prev) => [invitePost, ...prev]);
                wexkCloud.upsertPost(invitePost);
                pushNotification(isAr ? `تم نشر دعوة مجلس (${majlisName}) في الساحة` : `Published Majlis (${majlisName}) invite`);
              }}
              followedHandles={followedHandles}
              onToggleFollow={(h) => setFollowedHandles({ ...followedHandles, [h]: !followedHandles[h] })}
              watchHistory={watchHistory}
              onLogout={() => setIsAuthenticated(false)}
              renderBadge={renderVerifiedBadge}
              onShowBadgeInfo={(info) => setBadgeInfoModal(info)}
              appLang={appLang}
              setAppLang={setAppLang}
              lightMode={lightMode}
              setLightMode={setLightMode}
              viewedUser={viewedUser}
              onClearViewedUser={() => setViewedUser(null)}
              chatPartner={chatPartner}
              onStartDirectChat={(name, handle) => {
                setChatPartner({ name, handle });
                setActiveTab("messages");
              }}
            />
          )}
        </main>
      </div>

      {/* الشريط السفلي العائم */}
      <nav className="md:hidden fixed bottom-3 inset-x-4 z-30 floating-dock h-15 px-3">
        <div className="h-full grid grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === "profile") setViewedUser(null);
                  if (item.id === "messages") setChatPartner(null);
                  setActiveTab(item.id);
                }}
                className={`flex flex-col items-center justify-center relative transition ${
                  active ? "" : "wexk-muted"
                }`}
              >
                <Icon strokeWidth={active ? 2 : 1.5} className="w-6 h-6" />
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#0070F3] absolute bottom-1.5" />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* غرفة البث المباشر التفاعلية */}
      {activeLiveRoom && (
        <div dir={isAr ? "rtl" : "ltr"} className="fixed inset-0 z-50 bg-black text-white flex flex-col justify-between p-4 max-w-2xl mx-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-600 text-xs font-bold">
                <Radio className="w-3.5 h-3.5 animate-ping" />
                <span>LIVE</span>
              </div>
              <button
                onClick={() => setShowViewersModal(!showViewersModal)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-xs font-bold"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{liveViewersList.length}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {activeLiveRoom.isHost && (
                <button
                  onClick={() => setLiveFacingMode(liveFacingMode === "user" ? "environment" : "user")}
                  className="p-2 rounded-full bg-white/15 text-white"
                  title={isAr ? "قلب الكاميرا" : "Switch Camera"}
                >
                  <SwitchCamera className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setActiveLiveRoom(null)}
                className="px-4 py-1.5 rounded-full bg-white/15 text-xs font-bold"
              >
                {activeLiveRoom.isHost ? (isAr ? "إنهاء البث" : "End Live") : isAr ? "مغادرة" : "Leave"}
              </button>
            </div>
          </div>

          {showViewersModal && (
            <div className="p-3 rounded-2xl bg-zinc-900/95 border border-white/15 space-y-1.5 text-xs">
              <div className="font-bold text-zinc-400">{isAr ? "المشاهدون في البث:" : "Viewers in Live:"}</div>
              {liveViewersList.map((v, i) => (
                <div key={i} className="font-semibold">{v}</div>
              ))}
            </div>
          )}

          <div className="my-3 flex-1 rounded-3xl bg-zinc-900 overflow-hidden relative flex items-center justify-center">
            {activeLiveRoom.isHost ? (
              <video ref={broadcastVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            ) : (
              <div className="text-center space-y-2 p-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-[#0070F3]/20 border border-[#0070F3] flex items-center justify-center text-2xl font-bold">
                  {activeLiveRoom.hostName[0]}
                </div>
                <div className="font-bold text-base">{activeLiveRoom.hostName}</div>
                <div className="text-xs text-zinc-400">{activeLiveRoom.title}</div>
              </div>
            )}

            <div className="absolute bottom-3 inset-x-3 space-y-2">
              <div className="max-h-32 overflow-y-auto space-y-1.5">
                {liveComments.map((lc) => (
                  <div key={lc.id} className="px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-xs text-xs">
                    <span className="font-bold text-[#38BDF8]">{lc.author}: </span>
                    <span>{lc.text}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={liveCommentInput}
                  onChange={(e) => setLiveCommentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && liveCommentInput.trim()) {
                      setLiveComments([...liveComments, { id: Date.now().toString(), author: userName, text: liveCommentInput.trim() }]);
                      setLiveCommentInput("");
                    }
                  }}
                  placeholder={isAr ? "اكتب تعليقاً مباشراً في البث..." : "Comment live..."}
                  className="flex-1 h-10 rounded-full bg-black/70 border border-white/20 px-4 text-xs text-white focus:outline-none select-text"
                />
                <button
                  onClick={() => {
                    if (!liveCommentInput.trim()) return;
                    setLiveComments([...liveComments, { id: Date.now().toString(), author: userName, text: liveCommentInput.trim() }]);
                    setLiveCommentInput("");
                  }}
                  className="p-2.5 rounded-full bg-[#0070F3] text-white"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* محرر قص وتكبير الصورة والفلاتر للمنشورات */}
      {rawPostImageToCrop && (
        <PhotoEditorModal
          imageSrc={rawPostImageToCrop}
          isAvatar={false}
          appLang={appLang}
          onCancel={() => setRawPostImageToCrop(null)}
          onConfirm={(croppedUrl) => {
            setDraftMediaUrl(croppedUrl);
            setRawPostImageToCrop(null);
            setIsComposerOpen(true);
          }}
        />
      )}

      {/* نافذة القراءة المركزة */}
      {readingPost && (
        <div dir={isAr ? "rtl" : "ltr"} className={`fixed inset-0 z-50 p-6 flex flex-col justify-between max-w-2xl mx-auto app-shell ${lightMode ? "theme-light" : ""}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold wexk-muted">{isAr ? "قراءة مركزة" : "Focus Read"}</span>
            <button onClick={() => setReadingPost(null)} className="p-2 rounded-full wexk-surface">
              <X strokeWidth={1.5} className="w-5 h-5" />
            </button>
          </div>
          <div className="my-auto space-y-4 overflow-y-auto py-6">
            <div className="font-bold text-lg">{readingPost.author}</div>
            <p className="text-base leading-[1.8] whitespace-pre-line">{readingPost.content}</p>
          </div>
          <button onClick={() => setReadingPost(null)} className="w-full py-3.5 btn-primary text-sm">
            {isAr ? "إنهاء القراءة" : "Finish Reading"}
          </button>
        </div>
      )}

      {/* نافذة الشارة */}
      {badgeInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setBadgeInfoModal(null)}>
          <div dir={isAr ? "rtl" : "ltr"} className="w-full max-w-xs p-6 rounded-2xl wexk-surface text-center space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="font-bold text-sm">{badgeInfoModal.title}</div>
            <p className="text-xs wexk-muted leading-relaxed">{badgeInfoModal.desc}</p>
            <button onClick={() => setBadgeInfoModal(null)} className="w-full py-2.5 btn-primary text-xs">
              {isAr ? "تم" : "Done"}
            </button>
          </div>
        </div>
      )}

      {/* استوديو النشر النظيف */}
      {isComposerOpen && (
        <div dir={isAr ? "rtl" : "ltr"} className={`fixed inset-0 z-50 p-4 flex flex-col max-w-2xl mx-auto app-shell ${lightMode ? "theme-light" : ""}`}>
          <div className="flex items-center justify-between pb-3 border-b wexk-divider">
            <button onClick={() => setIsComposerOpen(false)} className="p-2 rounded-full">
              <X strokeWidth={1.5} className="w-5 h-5" />
            </button>
            <button onClick={handleSavePost} className="px-6 py-2 btn-primary text-xs">
              {editingPostId ? (isAr ? "حفظ" : "Save") : isAr ? "نشر" : "Post"}
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto py-3 border-b wexk-divider">
            {[
              { id: "inperson", label: isAr ? "جلسة حضورية" : "In-Person Session" },
              { id: "online", label: isAr ? "أونلاين / بث مباشر" : "Online Live" },
              { id: "summary", label: isAr ? "ملخص معرفي" : "Summary" },
            ].map((tp) => (
              <button
                key={tp.id}
                onClick={() => setPostType(tp.id as any)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                  postType === tp.id ? "btn-contrast" : "wexk-surface wexk-muted"
                }`}
              >
                {tp.label}
              </button>
            ))}
          </div>

          {postType === "online" && (
            <div className="pt-3">
              <button
                type="button"
                onClick={handleStartLiveCameraStream}
                className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <Video strokeWidth={1.8} className="w-4 h-4" />
                <span>{isAr ? "تشغيل الكاميرا وبدء البث الأونلاين الآن" : "Open Camera & Start Live Stream Now"}</span>
              </button>
            </div>
          )}

          <textarea
            value={postDraft}
            onChange={(e) => setPostDraft(e.target.value)}
            placeholder={
              postType === "online"
                ? isAr ? "اكتب عنوان الدرس أو البث المباشر الأونلاين..." : "Describe your live online session..."
                : isAr ? "شارك ما تعمل عليه أو اطلب شريكاً في مدينتك..." : "Share what you are building..."
            }
            className="w-full flex-1 bg-transparent resize-none pt-4 text-[15px] leading-relaxed focus:outline-none select-text"
            autoFocus
          />
          {draftLocation && (
            <div className="text-xs text-[#0070F3] mb-2 flex items-center gap-1">
              <MapPin strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>{draftLocation}</span>
            </div>
          )}
          {draftMediaUrl && (
            <div className="relative mb-3 rounded-2xl overflow-hidden">
              <button onClick={() => setDraftMediaUrl(null)} className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white">
                <X strokeWidth={1.5} className="w-4 h-4" />
              </button>
              {draftMediaType === "video" ? <video src={draftMediaUrl} controls className="max-h-60 w-full" /> : <img src={draftMediaUrl} className="max-h-60 w-full object-cover" />}
            </div>
          )}

          <div className="pt-3 border-t wexk-divider space-y-3">
            <button onClick={() => setReplyAudience(replyAudience === "all" ? "following" : replyAudience === "following" ? "verified" : "all")} className="text-xs text-[#0070F3] flex items-center gap-1.5">
              <Globe strokeWidth={1.5} className="w-3.5 h-3.5" />
              <span>{replyAudience === "all" ? (isAr ? "يمكن للجميع الرد" : "Everyone can reply") : replyAudience === "following" ? (isAr ? "المتابَعون فقط" : "Following only") : isAr ? "الموثقون فقط" : "Verified only"}</span>
            </button>
            <div className="flex items-center gap-2 overflow-x-auto">
              <label className="cursor-pointer p-2.5 rounded-full wexk-surface">
                <ImageIcon strokeWidth={1.5} className="w-4 h-4" />
                <input type="file" accept="image/*,video/*" className="hidden" onChange={handleMediaSelect} />
              </label>
              <button onClick={() => setDraftLocation(city)} className="p-2.5 rounded-full wexk-surface">
                <MapPin strokeWidth={1.5} className="w-4 h-4" />
              </button>
              <button
                onClick={async () => {
                  if (!postDraft.trim()) return;
                  setAiPolishing(true);
                  const res = await askWexkAI(`أعد صياغة هذا النص باحترافية واختصار بدون أي رموز تعبيرية: ${postDraft}`, "direct");
                  setPostDraft(res);
                  setAiPolishing(false);
                }}
                className="ms-auto text-xs wexk-surface px-4 py-2 rounded-full flex items-center gap-1.5 shrink-0 font-semibold"
              >
                <Sparkles strokeWidth={1.5} className="w-3.5 h-3.5" />
                <span>{aiPolishing ? (isAr ? "جاري التنظيم..." : "Polishing...") : isAr ? "تنظيم الصياغة" : "Polish"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* قائمة خيارات المنشور */}
      {activeMenuPost && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end justify-center" onClick={() => setActiveMenuPost(null)}>
          <div dir={isAr ? "rtl" : "ltr"} className="w-full max-w-2xl rounded-t-[28px] wexk-surface border-t p-5 space-y-2" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 bg-zinc-500/40 rounded-full mx-auto mb-3" />
            {activeMenuPost.handle === userHandle ? (
              <>
                <button onClick={() => { updatePosts((prev) => prev.map((p) => (p.id === activeMenuPost.id ? { ...p, pinned: !p.pinned } : p))); setActiveMenuPost(null); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 text-xs font-bold"><Pin strokeWidth={1.5} className="w-4 h-4" /><span>{activeMenuPost.pinned ? (isAr ? "إلغاء التثبيت" : "Unpin") : isAr ? "تثبيت" : "Pin"}</span></button>
                <button onClick={() => { setEditingPostId(activeMenuPost.id); setPostDraft(activeMenuPost.content); setIsComposerOpen(true); setActiveMenuPost(null); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 text-xs font-bold"><Edit3 strokeWidth={1.5} className="w-4 h-4" /><span>{isAr ? "تعديل" : "Edit"}</span></button>
                <button onClick={() => { updatePosts((prev) => prev.filter((p) => p.id !== activeMenuPost.id)); setActiveMenuPost(null); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 text-xs font-bold text-rose-500"><Trash2 strokeWidth={1.5} className="w-4 h-4" /><span>{isAr ? "حذف نهائياً" : "Delete"}</span></button>
              </>
            ) : (
              <button onClick={() => { updatePosts((prev) => prev.filter((p) => p.id !== activeMenuPost.id)); setActiveMenuPost(null); }} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 text-xs font-bold text-rose-500"><Trash2 strokeWidth={1.5} className="w-4 h-4" /><span>{isAr ? "إخفاء" : "Hide"}</span></button>
            )}
          </div>
        </div>
      )}

      {/* نافذة النقاش والردود المتداخلة المنظمة */}
      {selectedPostComments && (
        <div dir={isAr ? "rtl" : "ltr"} className={`fixed inset-0 z-50 flex flex-col max-w-2xl mx-auto app-shell ${lightMode ? "theme-light" : ""}`}>
          <div className="p-4 border-b wexk-divider flex items-center gap-3">
            <button onClick={() => setSelectedPostComments(null)} className="p-2 rounded-full">
              <ArrowRight strokeWidth={1.5} className="w-5 h-5" />
            </button>
            <span className="font-bold text-sm">{isAr ? "النقاش المنظم" : "Threaded Discussion"}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="pb-4 border-b wexk-divider">
              <div className="font-bold text-sm">{selectedPostComments.author}</div>
              <p className="text-xs mt-2 leading-relaxed">{selectedPostComments.content}</p>
            </div>
            {selectedPostComments.comments.map((c: any) => (
              <div
                key={c.id}
                className={`py-3 border-b wexk-divider space-y-1.5 ${
                  c.replyTo ? "ps-5 border-s-2 border-[#0070F3]/40" : ""
                }`}
              >
                <div className="flex justify-between text-[11px] wexk-muted">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">{c.author}</span>
                    {c.replyTo && (
                      <span className="text-[#0070F3] flex items-center gap-0.5">
                        <CornerDownLeft className="w-3 h-3" />
                        <span>{c.replyTo}</span>
                      </span>
                    )}
                  </div>
                  <span>{c.time}</span>
                </div>
                <p className="text-xs leading-relaxed">{c.text}</p>
                <button
                  type="button"
                  onClick={() => setReplyTargetAuthor(c.author)}
                  className="text-[11px] font-bold text-[#0070F3]"
                >
                  {isAr ? "رد" : "Reply"}
                </button>
              </div>
            ))}
          </div>

          <div className="p-3 border-t wexk-divider space-y-2">
            {replyTargetAuthor && (
              <div className="flex items-center justify-between px-3 py-1 rounded-full bg-[#0070F3]/15 text-[#0070F3] text-xs">
                <span>{isAr ? `الرد على: ${replyTargetAuthor}` : `Replying to: ${replyTargetAuthor}`}</span>
                <button onClick={() => setReplyTargetAuthor(null)}><X className="w-3.5 h-3.5" /></button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && replyInput.trim()) {
                    const updated = posts.map((p) =>
                      p.id === selectedPostComments.id
                        ? {
                            ...p,
                            comments: [
                              ...p.comments,
                              {
                                id: Date.now().toString(),
                                author: userName,
                                handle: userHandle,
                                badge: "blue" as BadgeType,
                                replyTo: replyTargetAuthor || undefined,
                                text: replyInput,
                                time: isAr ? "الآن" : "Now",
                              } as any,
                            ],
                          }
                        : p
                    );
                    updatePosts(() => updated);
                    const targetUpdated = updated.find((p) => p.id === selectedPostComments.id) || null;
                    setSelectedPostComments(targetUpdated);
                    if (targetUpdated) wexkCloud.upsertPost(targetUpdated);
                    pushNotification(isAr ? `أضفت رداً جديداً في النقاش` : "You replied in a discussion");
                    setReplyInput("");
                    setReplyTargetAuthor(null);
                  }
                }}
                placeholder={replyTargetAuthor ? (isAr ? `رد على ${replyTargetAuthor}...` : `Reply to ${replyTargetAuthor}...`) : isAr ? "اكتب تعليقاً..." : "Write a comment..."}
                className="flex-1 min-w-0 wexk-input rounded-full px-4 py-2.5 text-xs focus:outline-none select-text"
              />
              <button
                onClick={() => {
                  if (!replyInput.trim()) return;
                  const updated = posts.map((p) =>
                    p.id === selectedPostComments.id
                      ? {
                          ...p,
                          comments: [
                            ...p.comments,
                            {
                              id: Date.now().toString(),
                              author: userName,
                              handle: userHandle,
                              badge: "blue" as BadgeType,
                              replyTo: replyTargetAuthor || undefined,
                              text: replyInput,
                              time: isAr ? "الآن" : "Now",
                            } as any,
                          ],
                        }
                      : p
                  );
                  updatePosts(() => updated);
                  const targetUpdated = updated.find((p) => p.id === selectedPostComments.id) || null;
                  setSelectedPostComments(targetUpdated);
                  if (targetUpdated) wexkCloud.upsertPost(targetUpdated);
                  pushNotification(isAr ? `أضفت رداً جديداً في النقاش` : "You replied in a discussion");
                  setReplyInput("");
                  setReplyTargetAuthor(null);
                }}
                className="px-5 py-2.5 btn-primary text-xs shrink-0"
              >
                {isAr ? "رد" : "Reply"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مشغل الفيديو الكامل */}
      {fullScreenVideo && (
        <div dir="rtl" className="fixed inset-0 z-50 bg-black text-white flex flex-col justify-between p-4">
          <div className="flex items-center justify-between">
            <button onClick={() => setFullScreenVideo(null)} className="p-2 rounded-full bg-white/10">
              <X strokeWidth={1.5} className="w-5 h-5" />
            </button>
            <button onClick={() => setVideoSpeed(videoSpeed === 1 ? 1.5 : videoSpeed === 1.5 ? 2 : 1)} className="px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-bold">
              {videoSpeed}x
            </button>
          </div>
          {fullScreenVideo.mediaUrl && <video src={fullScreenVideo.mediaUrl} controls autoPlay className="w-full max-h-[75vh] object-contain" />}
          <div className="text-xs text-zinc-400">{fullScreenVideo.content}</div>
        </div>
      )}
    </div>
  );
}
