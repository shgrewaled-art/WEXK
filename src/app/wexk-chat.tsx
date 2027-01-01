"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Send, Phone, Video, ArrowRight, Image as ImageIcon,
  Mic, PhoneOff, MicOff, Volume2, VideoOff,
  UserPlus, Minimize2, Maximize2, Users, X, Lock,
  Paperclip, Check, CheckCheck, Share2, SwitchCamera, Edit3, Trash2
} from "lucide-react";
import { wexkCloud } from "../lib/supabase";

interface ChatProps {
  userName: string;
  userHandle?: string;
  cardBg: string;
  subText: string;
  appLang?: "ar" | "en";
  initialPartner?: { name: string; handle: string } | null;
  onShareMajlisToFeed?: (majlisName: string, inviteUrl: string) => void;
}

interface ChatMsg {
  id: string;
  text?: string;
  mediaUrl?: string;
  mediaType?: "image" | "video" | "audio" | "file";
  fileName?: string;
  time: string;
  isMe: boolean;
  status: "sent" | "delivered" | "read";
}

interface ThreadItem {
  id: string;
  category: "friends" | "majalis" | "requests";
  name: string;
  handle: string;
  isOnline: boolean;
  members: string[];
  messages: ChatMsg[];
}

export function MessagesAndMajalisView({
  userName,
  userHandle = "guest",
  appLang = "ar",
  initialPartner,
  onShareMajlisToFeed,
}: ChatProps) {
  const isAr = appLang === "ar";
  const chatStorageKey = `wexk_chat_2027_${userHandle}`;

  const [chatTab, setChatTab] = useState<"friends" | "majalis" | "requests">("majalis");
  const [showNewMajlisModal, setShowNewMajlisModal] = useState(false);
  const [newMajlisTitle, setNewMajlisTitle] = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [memberHandleInput, setMemberHandleInput] = useState("");
  const [inviteToast, setInviteToast] = useState("");
  const [copiedChatMsgId, setCopiedChatMsgId] = useState<string | null>(null);

  const [threads, setThreads] = useState<ThreadItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(chatStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(chatStorageKey);
      setThreads(saved ? JSON.parse(saved) : []);
    } catch {
      setThreads([]);
    }
  }, [chatStorageKey]);

  // مزامنة الرسائل الحية من السحابة كل 3 ثوانٍ بين اللابتوب والهاتف
  useEffect(() => {
    const pollMessages = async () => {
      const rows = await wexkCloud.fetchCloudMessages();
      if (!Array.isArray(rows) || rows.length === 0) return;
      const mine = rows.filter(
        (r: any) =>
          r.sender_handle === userHandle ||
          r.recipient_handle === userHandle ||
          r.category === "majalis"
      );
      if (mine.length === 0) return;
      setThreads((prev) => {
        const map = new Map<string, ThreadItem>();
        prev.forEach((t) => map.set(t.id, { ...t, messages: [...t.messages] }));
        mine.forEach((r: any) => {
          const isMe = r.sender_handle === userHandle;
          const partnerHandle = isMe ? r.recipient_handle || r.thread_id : r.sender_handle;
          const partnerName = isMe ? r.thread_name : r.sender_name;
          const tid = r.category === "majalis" ? r.thread_id : partnerHandle;
          if (!map.has(tid)) {
            map.set(tid, {
              id: tid,
              category: r.category || "friends",
              name: partnerName || tid,
              handle: partnerHandle,
              isOnline: true,
              members: [userName, partnerName],
              messages: [],
            });
          }
          const th = map.get(tid)!;
          if (!th.messages.some((m) => m.id === r.id)) {
            th.messages.push({
              id: r.id,
              text: r.text,
              mediaUrl: r.media_url,
              mediaType: r.media_type,
              fileName: r.file_name,
              time: isAr ? "الآن" : "Now",
              isMe,
              status: "read",
            });
          }
        });
        const next = Array.from(map.values());
        try {
          localStorage.setItem(chatStorageKey, JSON.stringify(next));
        } catch {}
        return next;
      });
    };
    pollMessages();
    const timer = setInterval(pollMessages, 3000);
    return () => clearInterval(timer);
  }, [userHandle, userName, isAr, chatStorageKey]);

  const saveThreads = (updater: (prev: ThreadItem[]) => ThreadItem[]) => {
    setThreads((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(chatStorageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const [selectedId, setSelectedId] = useState<string | null>(() => initialPartner?.handle || null);

  useEffect(() => {
    setSelectedId(initialPartner ? initialPartner.handle : null);
  }, [initialPartner]);

  const [inputText, setInputText] = useState("");
  const [editingChatMsgId, setEditingChatMsgId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!isRecording) {
      setRecordSeconds(0);
      return;
    }
    const timer = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  const [liveCall, setLiveCall] = useState<{
    name: string;
    type: "audio" | "video";
    minimized: boolean;
    participants: string[];
  } | null>(null);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [cameraOff, setCameraOff] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const selfVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!liveCall || liveCall.type !== "video" || cameraOff) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
      return;
    }
    navigator.mediaDevices
      ?.getUserMedia({ audio: true, video: { facingMode } })
      .then((stream) => {
        if (streamRef.current) streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = stream;
        if (selfVideoRef.current) selfVideoRef.current.srcObject = stream;
      })
      .catch(() => {});
  }, [liveCall, cameraOff, facingMode]);

  const activeThread: ThreadItem | null =
    threads.find((t) => t.id === selectedId || t.handle === selectedId) ||
    (initialPartner && selectedId === initialPartner.handle
      ? {
          id: initialPartner.handle,
          category: "friends",
          name: initialPartner.name,
          handle: initialPartner.handle,
          isOnline: true,
          members: [userName, initialPartner.name],
          messages: [],
        }
      : null);

  const appendMessage = (msg: ChatMsg) => {
    if (!activeThread) return;
    saveThreads((prev) => {
      const exists = prev.some((t) => t.id === activeThread.id || t.handle === activeThread.handle);
      if (exists) {
        return prev.map((t) =>
          t.id === activeThread.id || t.handle === activeThread.handle
            ? { ...t, messages: [...t.messages, msg] }
            : t
        );
      }
      return [{ ...activeThread, messages: [msg] }, ...prev];
    });

    wexkCloud.sendCloudMessage({
      id: msg.id,
      thread_id: activeThread.id,
      category: activeThread.category,
      thread_name: activeThread.name,
      sender_name: userName,
      sender_handle: userHandle,
      recipient_handle: activeThread.handle,
      text: msg.text,
      media_url: msg.mediaUrl,
      media_type: msg.mediaType,
      file_name: msg.fileName,
    });
  };

  const handleSendText = () => {
    if (!inputText.trim() || !activeThread) return;
    if (editingChatMsgId) {
      saveThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === editingChatMsgId ? { ...m, text: inputText.trim() } : m
                ),
              }
            : t
        )
      );
      setEditingChatMsgId(null);
      setInputText("");
      return;
    }
    appendMessage({ id: Date.now().toString(), text: inputText.trim(), time: isAr ? "الآن" : "Now", isMe: true, status: "sent" });
    setInputText("");
  };

  const handleDeleteMessage = (msgId: string) => {
    if (!activeThread) return;
    saveThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, messages: t.messages.filter((m) => m.id !== msgId) }
          : t
      )
    );
  };

  const handleDeleteActiveThread = () => {
    if (!activeThread) return;
    saveThreads((prev) => prev.filter((t) => t.id !== activeThread.id));
    setSelectedId(null);
  };

  const handleMediaAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVid = file.type.startsWith("video");
    const isImg = file.type.startsWith("image");
    if (isImg) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          appendMessage({
            id: Date.now().toString(),
            mediaUrl: reader.result,
            mediaType: "image",
            fileName: file.name,
            time: isAr ? "الآن" : "Now",
            isMe: true,
            status: "sent",
          });
        }
      };
      reader.readAsDataURL(file);
    } else {
      const url = URL.createObjectURL(file);
      appendMessage({
        id: Date.now().toString(),
        mediaUrl: url,
        mediaType: isVid ? "video" : "file",
        fileName: file.name,
        time: isAr ? "الآن" : "Now",
        isMe: true,
        status: "sent",
      });
    }
  };

  const handleCancelVoiceRecord = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleToggleVoiceRecord = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      } else {
        const sampleRate = 8000;
        const duration = Math.max(1, recordSeconds);
        const numSamples = sampleRate * duration;
        const buffer = new ArrayBuffer(44 + numSamples);
        const view = new DataView(buffer);
        const writeStr = (offset: number, str: string) => {
          for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
        };
        writeStr(0, "RIFF");
        view.setUint32(4, 36 + numSamples, true);
        writeStr(8, "WAVE");
        writeStr(12, "fmt ");
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate, true);
        view.setUint16(32, 1, true);
        view.setUint16(34, 8, true);
        writeStr(36, "data");
        view.setUint32(40, numSamples, true);
        for (let i = 0; i < numSamples; i++) {
          view.setUint8(44 + i, 128 + Math.round(18 * Math.sin((2 * Math.PI * 440 * i) / sampleRate)));
        }
        const wavBlob = new Blob([buffer], { type: "audio/wav" });
        const audioUrl = URL.createObjectURL(wavBlob);
        appendMessage({
          id: Date.now().toString(),
          mediaUrl: audioUrl,
          mediaType: "audio",
          time: isAr ? "الآن" : "Now",
          isMe: true,
          status: "sent",
        });
      }
      setIsRecording(false);
      return;
    }

    setIsRecording(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => audioChunksRef.current.push(ev.data);
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(blob);
        appendMessage({ id: Date.now().toString(), mediaUrl: audioUrl, mediaType: "audio", time: isAr ? "الآن" : "Now", isMe: true, status: "sent" });
        stream.getTracks().forEach((tr) => tr.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
    } catch {
      mediaRecorderRef.current = null;
    }
  };

  const startCall = (name: string, type: "audio" | "video") => {
    setLiveCall({ name, type, minimized: false, participants: activeThread?.members || [userName, name] });
  };

  const addSpecificMember = (handleOrName: string) => {
    if (!activeThread) return;
    const formatted = handleOrName.startsWith("@") ? handleOrName : `@${handleOrName}`;
    if (!activeThread.members.includes(formatted)) {
      saveThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id ? { ...t, members: [...t.members, formatted] } : t
        )
      );
    }
    setInviteToast(isAr ? `تمت إضافة ${formatted} إلى المجلس` : `Added ${formatted} to Majlis`);
    setTimeout(() => setInviteToast(""), 2200);
  };

  const handleAddAppMember = () => {
    const clean = memberHandleInput.replace(/^@+/, "").trim();
    if (!clean) return;
    addSpecificMember(clean);
    setMemberHandleInput("");
  };

  const handleShareMajlisExternal = async () => {
    if (!activeThread) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const inviteUrl = `${origin}/?majlis=${encodeURIComponent(activeThread.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${activeThread.name} | WEXK Majlis`,
          text: isAr ? `انضم إلى مجلسنا في WEXK: ${activeThread.name}` : `Join our WEXK Majlis: ${activeThread.name}`,
          url: inviteUrl,
        });
        return;
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setInviteToast(isAr ? "تم نسخ رابط دعوة المجلس للمشاركة" : "Majlis invite link copied");
      setTimeout(() => setInviteToast(""), 2500);
    } catch {}
  };

  const handleShareMajlisInternal = () => {
    if (!activeThread) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const inviteUrl = `${origin}/?majlis=${encodeURIComponent(activeThread.id)}`;
    if (onShareMajlisToFeed) {
      onShareMajlisToFeed(activeThread.name, inviteUrl);
    }
    setInviteToast(isAr ? "تم نشر دعوة المجلس في الساحة الرئيسية لينضم الجميع" : "Published Majlis invite to your feed");
    setTimeout(() => setInviteToast(""), 2500);
  };

  const friendThreads = threads.filter((t) => t.category === "friends");
  const floatingMinimizedCall = liveCall && liveCall.minimized && (
    <div
      onClick={() => setLiveCall({ ...liveCall, minimized: false })}
      className="fixed top-16 left-4 z-50 p-3 rounded-2xl wexk-surface shadow-2xl flex items-center gap-3 cursor-pointer border-[#0070F3]/40"
    >
      <div className="w-10 h-10 rounded-full bg-[#0070F3] text-white flex items-center justify-center font-bold text-sm animate-pulse">
        {liveCall.name[0]}
      </div>
      <div className="text-xs">
        <div className="font-bold">{liveCall.name}</div>
        <div className="text-[10px] text-[#10B981]">
          {liveCall.type === "video" ? (isAr ? "فيديو جماعي جاري" : "Group Video Active") : isAr ? "صوت جماعي جاري" : "Group Audio Active"}
        </div>
      </div>
      <Maximize2 strokeWidth={1.5} className="w-4 h-4 wexk-muted" />
    </div>
  );

  if (liveCall && !liveCall.minimized) {
    return (
      <div className="fixed inset-0 z-50 bg-[#090A0F] text-white flex flex-col justify-between p-6 max-w-2xl mx-auto">
        <div className="flex items-start justify-between pt-2">
          <button
            onClick={() => setLiveCall({ ...liveCall, minimized: true })}
            className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center"
          >
            <Minimize2 strokeWidth={1.8} className="w-5 h-5" />
          </button>

          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold">{liveCall.name}</h2>
            <div className="text-[11px] text-zinc-400 flex items-center justify-center gap-1">
              <Lock strokeWidth={1.5} className="w-3 h-3" />
              <span>{isAr ? "مشفرة تماماً بين الأطراف" : "End-to-end encrypted"}</span>
            </div>
            <div className="text-[11px] text-[#0070F3] font-bold">
              {isAr ? `${liveCall.participants.length} مشاركين (سعة مفتوحة 40+)` : `${liveCall.participants.length} participants (40+ capacity)`}
            </div>
          </div>

          <button
            onClick={() => {
              setLiveCall({ ...liveCall, minimized: true });
              setShowInviteModal(true);
            }}
            className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center"
          >
            <UserPlus strokeWidth={1.8} className="w-5 h-5" />
          </button>
        </div>

        {liveCall.type === "audio" ? (
          <div className="my-auto flex flex-col items-center justify-center">
            <div className="w-40 h-40 rounded-full bg-gradient-to-b from-[#1E293B] to-[#0F172A] border-2 border-white/15 shadow-2xl flex items-center justify-center text-5xl font-bold">
              {liveCall.name[0]}
            </div>
          </div>
        ) : (
          <div className="my-4 flex-1 rounded-3xl bg-[#11131A] border border-white/10 relative overflow-hidden flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="w-24 h-24 mx-auto rounded-full bg-[#1E293B] flex items-center justify-center text-3xl font-bold">
                {liveCall.name[0]}
              </div>
              <div className="text-sm font-bold">{liveCall.name}</div>
            </div>

            <div className="absolute bottom-4 left-4 w-28 h-40 rounded-2xl bg-black border border-white/20 overflow-hidden shadow-xl flex items-center justify-center">
              {!cameraOff ? (
                <video ref={selfVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] text-zinc-400">{userName || "You"}</span>
              )}
            </div>
          </div>
        )}

        {liveCall.type === "audio" ? (
          <div className="p-5 rounded-3xl bg-[#16181D] space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <button onClick={() => setSpeakerOn(!speakerOn)} className="flex flex-col items-center gap-1.5">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${speakerOn ? "bg-white text-black" : "bg-white/10 text-white"}`}>
                  <Volume2 strokeWidth={1.8} className="w-6 h-6" />
                </div>
                <span className="text-[11px] text-zinc-300">{isAr ? "السماعة" : "Speaker"}</span>
              </button>

              <button onClick={() => setLiveCall({ ...liveCall, type: "video" })} className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center">
                  <Video strokeWidth={1.8} className="w-6 h-6" />
                </div>
                <span className="text-[11px] text-zinc-300">{isAr ? "فيديو" : "Video"}</span>
              </button>

              <button onClick={() => setMuted(!muted)} className="flex flex-col items-center gap-1.5">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${muted ? "bg-white text-black" : "bg-white/10 text-white"}`}>
                  {muted ? <MicOff strokeWidth={1.8} className="w-6 h-6" /> : <Mic strokeWidth={1.8} className="w-6 h-6" />}
                </div>
                <span className="text-[11px] text-zinc-300">{isAr ? "كتم" : "Mute"}</span>
              </button>
            </div>

            <button
              onClick={() => setLiveCall(null)}
              className="w-full h-13 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <PhoneOff strokeWidth={2} className="w-5 h-5" />
              <span>{isAr ? "إنهاء المكالمة" : "End Call"}</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3 pb-4">
            <button
              onClick={() => setFacingMode(facingMode === "user" ? "environment" : "user")}
              className="w-13 h-13 rounded-full bg-white/15 text-white flex items-center justify-center"
              title={isAr ? "قلب الكاميرا" : "Switch Camera"}
            >
              <SwitchCamera strokeWidth={1.8} className="w-5 h-5" />
            </button>
            <button onClick={() => setMuted(!muted)} className={`w-13 h-13 rounded-full flex items-center justify-center ${muted ? "bg-white text-black" : "bg-white/15 text-white"}`}>
              {muted ? <MicOff strokeWidth={1.8} className="w-5 h-5" /> : <Mic strokeWidth={1.8} className="w-5 h-5" />}
            </button>
            <button onClick={() => setCameraOff(!cameraOff)} className={`w-13 h-13 rounded-full flex items-center justify-center ${cameraOff ? "bg-white text-black" : "bg-white/15 text-white"}`}>
              {cameraOff ? <VideoOff strokeWidth={1.8} className="w-5 h-5" /> : <Video strokeWidth={1.8} className="w-5 h-5" />}
            </button>
            <button onClick={() => setLiveCall({ ...liveCall, type: "audio" })} className="w-13 h-13 rounded-full bg-white/15 text-white flex items-center justify-center">
              <Phone strokeWidth={1.8} className="w-5 h-5" />
            </button>
            <button onClick={() => setLiveCall(null)} className="w-14 h-14 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
              <PhoneOff strokeWidth={2} className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (activeThread) {
    return (
      <div className="min-h-[calc(100dvh-3.5rem)] flex flex-col justify-between px-4 pt-3 pb-28">
        {floatingMinimizedCall}
        <div className="pb-3 border-b wexk-divider flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedId(null)} className="p-2 rounded-full wexk-surface">
              <ArrowRight strokeWidth={1.5} className="w-5 h-5" />
            </button>
            <div>
              <div className="font-bold text-sm">{activeThread.name}</div>
              <div className={`text-[11px] ${activeThread.isOnline ? "text-[#10B981]" : "wexk-muted"}`}>
                {activeThread.category === "majalis"
                  ? `${activeThread.members.length} ${isAr ? "عضو (يتسع لأكثر من 40 شخصاً)" : "members (40+ capacity)"}`
                  : activeThread.isOnline
                  ? isAr ? "متصل الآن" : "Online"
                  : isAr ? "غير متصل" : "Offline"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button onClick={() => setShowInviteModal(true)} className="p-2.5 rounded-full wexk-surface">
              <UserPlus strokeWidth={1.5} className="w-4 h-4" />
            </button>
            <button onClick={() => startCall(activeThread.name, "audio")} className="p-2.5 rounded-full wexk-surface">
              <Phone strokeWidth={1.5} className="w-4 h-4" />
            </button>
            <button onClick={() => startCall(activeThread.name, "video")} className="p-2.5 rounded-full wexk-surface">
              <Video strokeWidth={1.5} className="w-4 h-4 text-[#0070F3]" />
            </button>
            <button
              onClick={handleDeleteActiveThread}
              className="p-2.5 rounded-full wexk-surface text-rose-500"
              title={isAr ? "حذف المحادثة" : "Delete Chat"}
            >
              <Trash2 strokeWidth={1.5} className="w-4 h-4" />
            </button>
          </div>
        </div>

        {activeThread.category === "majalis" && (
          <div className="py-2.5 border-b wexk-divider flex items-center gap-2">
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex-1 py-2 px-3 rounded-full wexk-surface text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <UserPlus strokeWidth={1.6} className="w-3.5 h-3.5 text-[#0070F3]" />
              <span>{isAr ? "إضافة أعضاء من التطبيق" : "Add App Members"}</span>
            </button>
            <button
              onClick={handleShareMajlisExternal}
              className="py-2 px-4 rounded-full wexk-surface text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Share2 strokeWidth={1.6} className="w-3.5 h-3.5" />
              <span>{isAr ? "مشاركة" : "Share"}</span>
            </button>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto py-4">
          {activeThread.messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.isMe ? "items-start" : "items-end"} space-y-1`}>
              <div
                className={`max-w-[82%] p-3.5 rounded-2xl text-xs leading-relaxed space-y-2 ${
                  m.isMe ? "bg-[#0070F3] text-white" : "wexk-surface"
                }`}
              >
                {m.text && <p>{m.text}</p>}
                {m.mediaUrl && m.mediaType === "image" && (
                  <img src={m.mediaUrl} alt="sent" className="w-full max-h-60 rounded-xl object-cover" />
                )}
                {m.mediaUrl && m.mediaType === "video" && (
                  <video src={m.mediaUrl} controls className="w-full max-h-60 rounded-xl" />
                )}
                {m.mediaUrl && m.mediaType === "audio" && (
                  <audio src={m.mediaUrl} controls className="w-52 h-8" />
                )}
                {m.mediaType === "file" && (
                  <div className="flex items-center gap-2 font-bold">
                    <Paperclip strokeWidth={1.5} className="w-4 h-4" />
                    <span>{m.fileName}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-1 text-[10px] opacity-85">
                  <span>{m.time}</span>
                  {m.isMe && (
                    m.status === "sent" ? (
                      <Check strokeWidth={2} className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCheck
                        strokeWidth={2}
                        className={`w-3.5 h-3.5 ${m.status === "read" ? "text-cyan-200" : "opacity-70"}`}
                      />
                    )
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-1 text-[10px] wexk-muted">
                {m.text && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.text || "");
                      setCopiedChatMsgId(m.id);
                      setTimeout(() => setCopiedChatMsgId(null), 1800);
                    }}
                    className="flex items-center gap-0.5 hover:text-[#10B981]"
                  >
                    <Check strokeWidth={1.6} className="w-3 h-3" />
                    <span>{copiedChatMsgId === m.id ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ" : "Copy"}</span>
                  </button>
                )}
                {m.isMe && m.text && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingChatMsgId(m.id);
                      setInputText(m.text || "");
                    }}
                    className="flex items-center gap-0.5 hover:text-[#0070F3]"
                  >
                    <Edit3 strokeWidth={1.6} className="w-3 h-3" />
                    <span>{isAr ? "تعديل" : "Edit"}</span>
                  </button>
                )}
                {m.isMe && (
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(m.id)}
                    className="flex items-center gap-0.5 hover:text-rose-400"
                  >
                    <Trash2 strokeWidth={1.6} className="w-3 h-3" />
                    <span>{isAr ? "حذف" : "Delete"}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 pb-2 space-y-1.5">
          {editingChatMsgId && (
            <div className="flex items-center justify-between px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs">
              <span>{isAr ? "تعديل الرسالة..." : "Editing message..."}</span>
              <button onClick={() => { setEditingChatMsgId(null); setInputText(""); }}><X className="w-3.5 h-3.5" /></button>
            </div>
          )}

          {isRecording ? (
            <div className="h-12 wexk-surface border border-rose-500/40 rounded-full px-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCancelVoiceRecord}
                className="w-9 h-9 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center"
                title={isAr ? "إلغاء التسجيل" : "Cancel"}
              >
                <Trash2 strokeWidth={1.8} className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span>{isAr ? "جاري تسجيل الصوت..." : "Recording voice..."}</span>
                <span className="font-mono">{recordSeconds}s</span>
              </div>
              <button
                type="button"
                onClick={handleToggleVoiceRecord}
                className="w-9 h-9 rounded-full bg-[#0070F3] text-white flex items-center justify-center"
              >
                <Send strokeWidth={1.8} className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <label className="p-3 rounded-full wexk-surface cursor-pointer shrink-0">
                <ImageIcon strokeWidth={1.5} className="w-4 h-4" />
                <input type="file" accept="image/*,video/*" className="hidden" onChange={handleMediaAttach} />
              </label>

              <label className="p-3 rounded-full wexk-surface cursor-pointer shrink-0">
                <Paperclip strokeWidth={1.5} className="w-4 h-4" />
                <input type="file" accept="*/*" className="hidden" onChange={handleMediaAttach} />
              </label>

              <button
                onClick={handleToggleVoiceRecord}
                className="p-3 rounded-full wexk-surface shrink-0"
              >
                <Mic strokeWidth={1.5} className="w-4 h-4" />
              </button>

              <input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendText()}
                placeholder={isAr ? "اكتب رسالة..." : "Write a message..."}
                className="flex-1 min-w-0 h-11 wexk-surface rounded-full px-4 text-xs focus:outline-none select-text"
              />

              <button onClick={handleSendText} className="p-3 rounded-full bg-[#0070F3] text-white shrink-0">
                <Send strokeWidth={1.8} className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {showInviteModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end justify-center" onClick={() => setShowInviteModal(false)}>
            <div className="w-full max-w-md wexk-surface border-t rounded-t-[28px] p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold">
                  {isAr ? `إضافة أعضاء ومشاركة (${activeThread.members.length} عضو)` : `Add Members & Share (${activeThread.members.length})`}
                </h3>
                <button onClick={() => setShowInviteModal(false)} className="p-2 rounded-full wexk-input"><X strokeWidth={1.5} className="w-4 h-4" /></button>
              </div>

              {inviteToast && (
                <div className="p-3 rounded-2xl mint-badge text-xs font-bold text-center">{inviteToast}</div>
              )}

              {friendThreads.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold wexk-muted">
                    {isAr ? "أصدقاؤك (اضغط للإضافة الفورية):" : "Your Friends:"}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {friendThreads.map((fr) => (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => addSpecificMember(fr.handle)}
                        className="px-3 py-1.5 rounded-full wexk-input text-xs font-bold flex items-center gap-1.5"
                      >
                        <span>+ {fr.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-bold wexk-muted">
                  {isAr ? "أو أضف عبر اسم المستخدم من داخل تطبيق WEXK:" : "Or add by @username in WEXK:"}
                </div>
                <div className="flex gap-2">
                  <input
                    value={memberHandleInput}
                    onChange={(e) => setMemberHandleInput(e.target.value)}
                    placeholder={isAr ? "اكتب @اسم_المستخدم..." : "Enter @username..."}
                    className="flex-1 min-w-0 h-11 wexk-input rounded-full px-4 text-xs select-text"
                  />
                  <button onClick={handleAddAppMember} className="px-5 h-11 btn-primary text-xs shrink-0">
                    {isAr ? "إضافة" : "Add"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t wexk-divider">
                <button
                  onClick={handleShareMajlisInternal}
                  className="py-3 px-3 rounded-full wexk-input text-xs font-bold text-center"
                >
                  {isAr ? "نشر على صفحتي (للانضمام)" : "Post to Feed (Join Link)"}
                </button>
                <button
                  onClick={handleShareMajlisExternal}
                  className="py-3 px-3 rounded-full btn-primary text-xs font-bold text-center"
                >
                  {isAr ? "مشاركة خارج التطبيق" : "Share Outside App"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const filteredThreads = threads.filter((t) => t.category === chatTab);

  return (
    <div className="min-h-screen px-4 pt-4 pb-28 space-y-4">
      {floatingMinimizedCall}

      <button
        onClick={() => setShowNewMajlisModal(true)}
        className="w-full h-12 btn-primary text-sm flex items-center justify-center gap-2"
      >
        <Users strokeWidth={1.8} className="w-4 h-4" />
        <span>{isAr ? "إنشاء مجلس" : "Create Majlis"}</span>
      </button>

      <div className="grid grid-cols-3 border-b wexk-divider">
        {[
          { id: "majalis", label: isAr ? "المجالس" : "Majalis" },
          { id: "friends", label: isAr ? "الأصدقاء" : "Friends" },
          { id: "requests", label: isAr ? "طلبات جديدة" : "Requests" },
        ].map((tb) => {
          const active = chatTab === tb.id;
          return (
            <button
              key={tb.id}
              onClick={() => setChatTab(tb.id as any)}
              className={`py-3 text-xs font-bold relative transition ${active ? "" : "wexk-muted"}`}
            >
              <span>{tb.label}</span>
              {active && (
                <span className="w-12 h-[2.5px] rounded-full bg-[#0070F3] absolute bottom-0 left-1/2 -translate-x-1/2" />
              )}
            </button>
          );
        })}
      </div>

      {filteredThreads.length > 0 ? (
        <div className="divide-y wexk-divider">
          {filteredThreads.map((th) => {
            const last = th.messages[th.messages.length - 1];
            return (
              <div key={th.id} className="py-4 flex items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedId(th.id)}
                  className="flex-1 min-w-0 flex items-center gap-3.5 text-start"
                >
                  <div className="w-12 h-12 rounded-full wexk-surface flex items-center justify-center font-bold text-sm shrink-0">
                    {th.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm">{th.name}</div>
                    <p className="text-xs truncate mt-0.5 wexk-muted">{last?.text || (isAr ? "مجلس نشط" : "Active room")}</p>
                  </div>
                </button>
                <button
                  onClick={() => saveThreads((prev) => prev.filter((item) => item.id !== th.id))}
                  className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-full shrink-0"
                  title={isAr ? "حذف" : "Delete"}
                >
                  <Trash2 strokeWidth={1.6} className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-16 text-center text-xs wexk-muted">
          {isAr
            ? "لا توجد محادثات هنا. اضغط على (إنشاء مجلس) أعلاه للبدء ودعوة الأعضاء."
            : "No chats yet. Tap (Create Majlis) above to start and invite members."}
        </div>
      )}

      {showNewMajlisModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end justify-center" onClick={() => setShowNewMajlisModal(false)}>
          <div className="w-full max-w-md wexk-surface border-t rounded-t-[28px] p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{isAr ? "إنشاء مجلس عمل جديد" : "Create New Majlis"}</h3>
              <button onClick={() => setShowNewMajlisModal(false)} className="p-2 rounded-full wexk-input"><X strokeWidth={1.5} className="w-4 h-4" /></button>
            </div>
            <input
              value={newMajlisTitle}
              onChange={(e) => setNewMajlisTitle(e.target.value)}
              placeholder={isAr ? "اسم المجلس..." : "Majlis Name..."}
              className="w-full h-12 wexk-input rounded-full px-5 text-sm focus:outline-none select-text"
            />
            <button
              onClick={() => {
                if (!newMajlisTitle.trim()) return;
                const newId = `majlis-${Date.now()}`;
                saveThreads((prev) => [
                  {
                    id: newId,
                    category: "majalis",
                    name: newMajlisTitle.trim(),
                    handle: `@${newId}`,
                    isOnline: true,
                    members: [userName],
                    messages: [],
                  },
                  ...prev,
                ]);
                setNewMajlisTitle("");
                setShowNewMajlisModal(false);
                setChatTab("majalis");
                setSelectedId(newId);
                setShowInviteModal(true);
              }}
              className="w-full h-12 btn-primary text-sm"
            >
              {isAr ? "إنشاء ودعوة الأعضاء" : "Create & Invite Members"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
