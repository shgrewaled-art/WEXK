"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play, Pause, RotateCcw, Send, SlidersHorizontal,
  Volume2, VolumeX, Share2, Check,
  Plus, Mic, AudioLines, Camera, Image as ImageIcon,
  Paperclip, Gauge, ArrowRight, MessageSquarePlus, Menu, ArrowUp, Sparkles, X,
  Edit3, Trash2, Download
} from "lucide-react";

interface StudioFieldProps {
  mode: "field" | "studio";
  userHandle?: string;
  city: string;
  lightMode: boolean;
  appLang: "ar" | "en";
  onOpenChat: () => void;
  onSessionCompleted?: (mins: number, task: string) => void;
}

interface AiMsg {
  id: string;
  role: "user" | "ai";
  text: string;
  imagePreview?: string;
  generatedImage?: string;
  generatedFile?: { name: string; content: string };
  fileName?: string;
}

interface SavedAiThread {
  id: string;
  title: string;
  date: string;
  messages: AiMsg[];
}

interface PendingAttachment {
  name: string;
  mimeType: string;
  base64: string;
  previewUrl?: string;
  isImage: boolean;
}

function GlowingRobotIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className}>
      <defs>
        <radialGradient id="roboHeadSmall" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="86" rx="46" ry="12" fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeOpacity="0.7" />
      <path d="M36 98C36 84 84 84 84 98" fill="url(#roboHeadSmall)" opacity="0.9" />
      <rect x="28" y="24" width="64" height="52" rx="26" fill="url(#roboHeadSmall)" />
      <rect x="22" y="42" width="7" height="18" rx="3.5" fill="#1E3A8A" />
      <rect x="91" y="42" width="7" height="18" rx="3.5" fill="#1E3A8A" />
      <rect x="35" y="33" width="50" height="34" rx="17" fill="#050814" />
      <path d="M44 50C46 45 52 45 54 50" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M66 50C68 45 74 45 76 50" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function StudioAndField({ userHandle = "guest", city, lightMode, appLang, onSessionCompleted }: StudioFieldProps) {
  const isAr = appLang === "ar";
  const storageKey = `wexk_ai_${userHandle}`;

  const [durationMins, setDurationMins] = useState<25 | 50 | 90>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [ambientSound, setAmbientSound] = useState<"none" | "rain" | "cafe">("none");
  const [sessionDone, setSessionDone] = useState(false);
  const [cardShared, setCardShared] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  const [quickHeroQuestion, setQuickHeroQuestion] = useState("");
  const [isAiFullPage, setIsAiFullPage] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [deepThinkMode, setDeepThinkMode] = useState(false);
  const [voiceModeActive, setVoiceModeActive] = useState(false);
  const [voiceStatusText, setVoiceStatusText] = useState("");
  const [voiceQuickText, setVoiceQuickText] = useState("");
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceRecSeconds, setVoiceRecSeconds] = useState(0);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);

  const [pendingAttachment, setPendingAttachment] = useState<PendingAttachment | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const liveCameraRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const activeThreadIdRef = useRef<string>(`thread-${Date.now()}`);
  const [aiMessages, setAiMessages] = useState<AiMsg[]>([]);
  const [savedThreads, setSavedThreads] = useState<SavedAiThread[]>([]);

  useEffect(() => {
    if (!isRecordingVoice) {
      setVoiceRecSeconds(0);
      return;
    }
    const timer = setInterval(() => setVoiceRecSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecordingVoice]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setSavedThreads(raw ? JSON.parse(raw) : []);
      setAiMessages([]);
      activeThreadIdRef.current = `thread-${Date.now()}`;
    } catch {
      setSavedThreads([]);
    }
  }, [storageKey]);

  const formatRealDateTime = () => {
    const d = new Date();
    return d.toLocaleDateString(isAr ? "ar-EG" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const persistThread = (msgs: AiMsg[]) => {
    if (msgs.length === 0) return;
    const currentId = activeThreadIdRef.current;
    const autoTitle = msgs[0].text.replace(/\s+/g, " ").trim().slice(0, 34);
    setSavedThreads((prev) => {
      const existing = prev.find((t) => t.id === currentId);
      const others = prev.filter((t) => t.id !== currentId);
      const updated: SavedAiThread[] = [
        {
          id: currentId,
          title: autoTitle || (isAr ? "محادثة جديدة" : "New Chat"),
          date: existing?.date || formatRealDateTime(),
          messages: msgs,
        },
        ...others,
      ];
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const deleteThread = (id: string) => {
    setSavedThreads((prev) => {
      const next = prev.filter((t) => t.id !== id);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (activeThreadIdRef.current === id) {
      activeThreadIdRef.current = `thread-${Date.now()}`;
      setAiMessages([]);
    }
  };

  const startAmbientAudio = (sound: "none" | "rain" | "cafe", active: boolean) => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as any).stop?.();
        noiseNodeRef.current.disconnect();
      } catch {}
      noiseNodeRef.current = null;
    }
    if (!active || sound === "none") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = sound === "rain" ? 950 : 420;

      const gain = ctx.createGain();
      gain.gain.value = sound === "rain" ? 0.14 : 0.18;

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start(0);
      noiseNodeRef.current = whiteNoise;
    } catch {}
  };

  const playCompletionBell = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = audioCtxRef.current || new AudioCtx();
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.8);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.95);
    } catch {}
  };

  useEffect(() => {
    startAmbientAudio(ambientSound, timerRunning);
    return () => startAmbientAudio("none", false);
  }, [timerRunning, ambientSound]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setSessionDone(true);
          playCompletionBell();
          if (onSessionCompleted) onSessionCompleted(durationMins, taskName);
          return durationMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, durationMins, taskName, onSessionCompleted]);

  useEffect(() => {
    if (!cameraModalOpen) {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((tr) => tr.stop());
        cameraStreamRef.current = null;
      }
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraModalOpen(false);
      nativeCameraInputRef.current?.click();
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        cameraStreamRef.current = stream;
        if (liveCameraRef.current) liveCameraRef.current.srcObject = stream;
      })
      .catch(() => {
        setCameraModalOpen(false);
        nativeCameraInputRef.current?.click();
      });
  }, [cameraModalOpen]);

  const captureCameraPhoto = () => {
    const video = liveCameraRef.current;
    if (!video) {
      setCameraModalOpen(false);
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = Math.round((video.videoHeight || 480) * (768 / (video.videoWidth || 640)));
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
    const base64 = dataUrl.split(",")[1] || "";
    setCameraModalOpen(false);
    setPendingAttachment({
      name: "camera-photo.jpg",
      mimeType: "image/jpeg",
      base64,
      previewUrl: dataUrl,
      isImage: true,
    });
  };

  const handleSelectAttachmentFile = (file: File, forceImage = false) => {
    setShowAttachMenu(false);
    const isImg = forceImage || file.type.startsWith("image/");
    if (isImg) {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.src = reader.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxW = 800;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedUrl = canvas.toDataURL("image/jpeg", 0.8);
          setPendingAttachment({
            name: file.name,
            mimeType: "image/jpeg",
            base64: compressedUrl.split(",")[1] || "",
            previewUrl: compressedUrl,
            isImage: true,
          });
        };
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        setPendingAttachment({
          name: file.name,
          mimeType: file.type || "application/pdf",
          base64: result.split(",")[1] || "",
          isImage: false,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const callGeminiApi = async (promptText: string, attachment?: PendingAttachment | null) => {
    const contextHint = city ? ` (User city: ${city}, handle: ${userHandle})` : "";
    const instruction = deepThinkMode
      ? `${promptText}${contextHint}\n(Provide a deep, comprehensive step-by-step analysis in the user's exact language)`
      : `${promptText}${contextHint}`;
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: instruction,
        persona: "direct",
        mediaBase64: attachment?.base64 || undefined,
        mediaMimeType: attachment?.mimeType || undefined,
      }),
    });
    return await res.json();
  };

  const sendAiMessage = async (customText?: string) => {
    const prompt = (customText ?? aiInput).trim();
    const att = pendingAttachment;
    if (!prompt && !att) return;

    const displayMsg = prompt || (att ? `${isAr ? "مرفق:" : "Attachment:"} ${att.name}` : "");

    let baseHistory = aiMessages;
    if (editingMsgId) {
      const idx = aiMessages.findIndex((m) => m.id === editingMsgId);
      if (idx !== -1) baseHistory = aiMessages.slice(0, idx);
      setEditingMsgId(null);
    }

    const newUserMsg: AiMsg = {
      id: Date.now().toString(),
      role: "user",
      text: displayMsg,
      imagePreview: att?.previewUrl,
      fileName: att?.name,
    };

    const nextMsgs = [...baseHistory, newUserMsg];
    setAiMessages(nextMsgs);
    persistThread(nextMsgs);
    if (!customText) setAiInput("");
    setPendingAttachment(null);
    setAiLoading(true);

    const data = await callGeminiApi(displayMsg, att);
    const finalMsgs: AiMsg[] = [
      ...nextMsgs,
      {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: data.reply || (isAr ? "تم الاستلام." : "Received."),
        generatedImage: data.generatedImage,
        generatedFile: data.generatedFile,
      },
    ];
    setAiMessages(finalMsgs);
    persistThread(finalMsgs);
    setAiLoading(false);
  };

  const speakText = (txt: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(txt);
      utter.lang = /[a-zA-Z]/.test(txt) && !/[\u0600-\u06FF]/.test(txt) ? "en-US" : "ar-SA";
      window.speechSynthesis.speak(utter);
    }
  };

  const startLiveVoiceSession = () => {
    setVoiceModeActive(true);
    setVoiceStatusText(isAr ? "تحدث الآن أو اكتب بالأسفل وسأجيبك بصوت مسموع..." : "Speak now or type below for voice reply...");
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      const rec = new SpeechRec();
      rec.lang = isAr ? "ar-SA" : "en-US";
      rec.onresult = async (e: any) => {
        const spoken = e.results?.[0]?.[0]?.transcript;
        if (!spoken) return;
        setVoiceStatusText(spoken);
        const data = await callGeminiApi(spoken, null);
        setVoiceStatusText(data.reply);
        speakText(data.reply);
      };
      rec.start();
    } catch {}
  };

  const handleVoiceQuickSubmit = async () => {
    const q = voiceQuickText.trim();
    if (!q) return;
    setVoiceQuickText("");
    setVoiceStatusText(isAr ? "جاري التحليل والرد الصوتي..." : "Thinking...");
    const data = await callGeminiApi(q, null);
    setVoiceStatusText(data.reply);
    speakText(data.reply);
  };

  const handleDurationChange = (m: 25 | 50 | 90) => {
    setTimerRunning(false);
    setDurationMins(m);
    setSecondsLeft(m * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - secondsLeft / (durationMins * 60));

  const handleHeroAsk = () => {
    const q = quickHeroQuestion.trim();
    setQuickHeroQuestion("");
    setIsAiFullPage(true);
    if (q) sendAiMessage(q);
  };
  if (isAiFullPage) {
    return (
      <div
        dir={isAr ? "rtl" : "ltr"}
        className={`fixed inset-0 z-50 app-shell flex flex-col justify-between max-w-2xl mx-auto overflow-x-hidden ${
          lightMode ? "theme-light" : ""
        }`}
      >
        <div className="px-4 h-14 flex items-center justify-between border-b wexk-divider">
          <div className="flex items-center gap-2">
            <button onClick={() => setIsAiFullPage(false)} className="p-2.5 rounded-full wexk-surface">
              <ArrowRight strokeWidth={1.5} className="w-5 h-5" />
            </button>
            <button onClick={() => setShowHistoryDrawer(true)} className="p-2.5 rounded-full wexk-surface">
              <Menu strokeWidth={1.5} className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <GlowingRobotIcon className="w-7 h-7" />
            <span>WEXK AI Co-Founder</span>
          </div>

          <button
            onClick={() => {
              activeThreadIdRef.current = `thread-${Date.now()}`;
              setAiMessages([]);
              setPendingAttachment(null);
              setEditingMsgId(null);
            }}
            className="p-2.5 rounded-full wexk-surface"
            title={isAr ? "محادثة جديدة" : "New Chat"}
          >
            <MessageSquarePlus strokeWidth={1.5} className="w-5 h-5" />
          </button>
        </div>

        {/* قائمة جانبية منزلقة حقيقية لسجل المحادثات مع التاريخ الفعلي */}
        {showHistoryDrawer && (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex"
            onClick={() => setShowHistoryDrawer(false)}
          >
            <div
              className="w-76 max-w-[82vw] h-full wexk-surface border-e wexk-divider p-4 flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b wexk-divider">
                  <div className="text-sm font-bold">
                    {isAr ? `سجل المحادثات (${savedThreads.length})` : `Chat History (${savedThreads.length})`}
                  </div>
                  <button onClick={() => setShowHistoryDrawer(false)} className="p-1.5 rounded-full wexk-input">
                    <X strokeWidth={1.6} className="w-4 h-4" />
                  </button>
                </div>

                {savedThreads.length > 0 ? (
                  <div className="space-y-2">
                    {savedThreads.map((th) => (
                      <div
                        key={th.id}
                        className="p-3 rounded-2xl wexk-input flex items-center justify-between gap-2"
                      >
                        <button
                          onClick={() => {
                            activeThreadIdRef.current = th.id;
                            setAiMessages(th.messages);
                            setShowHistoryDrawer(false);
                          }}
                          className="flex-1 min-w-0 text-start space-y-1"
                        >
                          <div className="text-xs font-bold truncate">{th.title}</div>
                          <div className="text-[10px] wexk-muted">{th.date}</div>
                        </button>
                        <button
                          onClick={() => deleteThread(th.id)}
                          className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-full shrink-0"
                        >
                          <Trash2 strokeWidth={1.6} className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs wexk-muted py-8 text-center">
                    {isAr ? "ابدأ أول محادثة لتُحفظ هنا بتاريخها." : "Start a chat to save it here."}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleSelectAttachmentFile(e.target.files[0], true)}
        />

        {cameraModalOpen && (
          <div className="fixed inset-0 z-50 bg-black flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <button onClick={() => setCameraModalOpen(false)} className="p-2.5 rounded-full bg-white/10 text-white">
                <X strokeWidth={1.8} className="w-5 h-5" />
              </button>
              <span className="text-xs font-bold text-white">{isAr ? "التقط صورة لإرفاقها" : "Capture Photo"}</span>
              <div className="w-9" />
            </div>
            <video ref={liveCameraRef} autoPlay playsInline className="w-full max-h-[68vh] rounded-3xl bg-zinc-900 object-cover my-auto" />
            <button onClick={captureCameraPhoto} className="w-16 h-16 mx-auto rounded-full bg-white border-4 border-[#0070F3] shadow-xl" />
          </div>
        )}

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 space-y-4">
          {voiceModeActive ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-5 px-4">
              <div className="w-28 h-28 rounded-full bg-[#0070F3]/20 border border-[#0070F3] flex items-center justify-center animate-pulse">
                <AudioLines strokeWidth={1.8} className="w-12 h-12 text-[#0070F3]" />
              </div>
              <div className="space-y-2 max-w-sm">
                <div className="font-bold text-base">
                  {isAr ? "المحادثة الصوتية المباشرة" : "Live Voice Mode"}
                </div>
                <p className="text-xs wexk-muted leading-relaxed whitespace-pre-line">{voiceStatusText}</p>
              </div>

              <div className="w-full max-w-sm flex items-center gap-2">
                <input
                  value={voiceQuickText}
                  onChange={(e) => setVoiceQuickText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleVoiceQuickSubmit()}
                  placeholder={isAr ? "أو اكتب هنا ليقرأ لك الرد صوتياً..." : "Or type here for spoken reply..."}
                  className="flex-1 h-11 wexk-surface rounded-full px-4 text-xs focus:outline-none select-text"
                />
                <button onClick={handleVoiceQuickSubmit} className="p-3 rounded-full bg-[#0070F3] text-white">
                  <Send strokeWidth={1.8} className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-3">
                <button onClick={startLiveVoiceSession} className="px-5 py-2.5 btn-primary text-xs">
                  {isAr ? "تحدث بالميكروفون" : "Speak"}
                </button>
                <button
                  onClick={() => {
                    window.speechSynthesis?.cancel();
                    setVoiceModeActive(false);
                  }}
                  className="px-5 py-2.5 rounded-full bg-rose-600 text-white text-xs font-bold"
                >
                  {isAr ? "إنهاء" : "Exit"}
                </button>
              </div>
            </div>
          ) : aiMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-2">
              <GlowingRobotIcon className="w-24 h-24" />
              <div className="text-base font-bold">
                {isAr ? "كيف يمكنني مساعدتك في مشروعك اليوم؟" : "How can I help you build today?"}
              </div>
              <div className="grid grid-cols-2 gap-2 w-full max-w-sm pt-2">
                {(isAr
                  ? [
                      "صمّم لي نموذج عمل لمشروعي",
                      "اكتب خطة إطلاق خلال 30 يوماً",
                      "ساعدني في حل مشكلة برمجية",
                      "أنشئ صورة شعار احترافي",
                    ]
                  : [
                      "Build a Business Model Canvas",
                      "Create a 30-day launch roadmap",
                      "Debug and optimize my code",
                      "Generate a modern logo image",
                    ]
                ).map((quickPrompt) => (
                  <button
                    key={quickPrompt}
                    type="button"
                    onClick={() => sendAiMessage(quickPrompt)}
                    className="p-3 rounded-2xl wexk-surface text-xs font-semibold text-start hover:border-[#0070F3] transition"
                  >
                    {quickPrompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            aiMessages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === "user" ? "items-start" : "items-end"} space-y-1`}>
                <div
                  className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-line break-words overflow-hidden space-y-2.5 ${
                    msg.role === "user" ? "bg-[#0070F3] text-white" : "wexk-surface"
                  }`}
                >
                  {msg.imagePreview && (
                    <img src={msg.imagePreview} alt="upload" className="w-full max-h-56 rounded-xl object-cover" />
                  )}
                  {!msg.imagePreview && msg.fileName && (
                    <div className="text-xs font-bold flex items-center gap-1.5 opacity-90">
                      <Paperclip strokeWidth={1.5} className="w-3.5 h-3.5" />
                      <span>{msg.fileName}</span>
                    </div>
                  )}
                  <p>{msg.text}</p>

                  {msg.generatedImage && (
                    <div className="space-y-2 pt-1">
                      <img src={msg.generatedImage} alt="AI generated" className="w-full rounded-xl object-cover" />
                      <a
                        href={msg.generatedImage}
                        download={`wexk-ai-${Date.now()}.jpg`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0070F3] text-white text-xs font-bold"
                      >
                        <Download strokeWidth={1.8} className="w-3.5 h-3.5" />
                        <span>{isAr ? "تحميل الصورة" : "Download Image"}</span>
                      </a>
                    </div>
                  )}

                  {msg.generatedFile && (
                    <button
                      type="button"
                      onClick={() => {
                        const blob = new Blob([msg.generatedFile!.content], { type: "text/plain;charset=utf-8" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = msg.generatedFile!.name;
                        a.click();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0070F3] text-white text-xs font-bold"
                    >
                      <Download strokeWidth={1.8} className="w-3.5 h-3.5" />
                      <span>{isAr ? `تحميل الملف (${msg.generatedFile.name})` : `Download (${msg.generatedFile.name})`}</span>
                    </button>
                  )}
                </div>

                {/* أزرار نسخ وتعديل وحذف الرسالة */}
                <div className="flex items-center gap-2.5 px-1 text-[10px] wexk-muted">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(msg.text);
                      setCopiedMsgId(msg.id);
                      setTimeout(() => setCopiedMsgId(null), 1800);
                    }}
                    className="flex items-center gap-0.5 hover:text-[#10B981]"
                  >
                    <Check strokeWidth={1.6} className="w-3 h-3" />
                    <span>{copiedMsgId === msg.id ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ" : "Copy"}</span>
                  </button>
                  {msg.role === "user" && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMsgId(msg.id);
                        setAiInput(msg.text);
                      }}
                      className="flex items-center gap-0.5 hover:text-[#0070F3]"
                    >
                      <Edit3 strokeWidth={1.6} className="w-3 h-3" />
                      <span>{isAr ? "تعديل" : "Edit"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const filtered = aiMessages.filter((m) => m.id !== msg.id);
                      setAiMessages(filtered);
                      persistThread(filtered);
                    }}
                    className="flex items-center gap-0.5 hover:text-rose-400"
                  >
                    <Trash2 strokeWidth={1.6} className="w-3 h-3" />
                    <span>{isAr ? "حذف" : "Delete"}</span>
                  </button>
                </div>
              </div>
            ))
          )}
          {aiLoading && (
            <div className="text-xs wexk-muted text-end px-2">
              {isAr ? "جاري التحليل والتفكير..." : "Analyzing & thinking..."}
            </div>
          )}
        </div>

        {/* قائمة المرفقات المنبثقة عند الضغط على (+) */}
        {showAttachMenu && (
          <div className="px-4 pb-2">
            <div className="p-3 rounded-3xl wexk-surface shadow-2xl space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setShowAttachMenu(false);
                  setCameraModalOpen(true);
                }}
                className="w-full p-2.5 rounded-2xl hover:bg-white/5 flex items-center justify-between text-xs font-bold"
              >
                <span>{isAr ? "الكاميرا" : "Camera"}</span>
                <span className="p-2 rounded-full wexk-input"><Camera strokeWidth={1.5} className="w-4 h-4" /></span>
              </button>

              <label className="w-full p-2.5 rounded-2xl hover:bg-white/5 flex items-center justify-between cursor-pointer text-xs font-bold">
                <span>{isAr ? "الصور" : "Photos"}</span>
                <span className="p-2 rounded-full wexk-input"><ImageIcon strokeWidth={1.5} className="w-4 h-4" /></span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleSelectAttachmentFile(e.target.files[0], true)}
                />
              </label>

              <label className="w-full p-2.5 rounded-2xl hover:bg-white/5 flex items-center justify-between cursor-pointer text-xs font-bold">
                <span>{isAr ? "الملفات (محاضرات، PDF، صوت، فيديو)" : "Files (Lectures, PDF, Audio, Video)"}</span>
                <span className="p-2 rounded-full wexk-input"><Paperclip strokeWidth={1.5} className="w-4 h-4" /></span>
                <input
                  type="file"
                  accept="*/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleSelectAttachmentFile(e.target.files[0], false)}
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setDeepThinkMode(!deepThinkMode);
                  setShowAttachMenu(false);
                }}
                className="w-full p-2.5 rounded-2xl hover:bg-white/5 flex items-center justify-between text-xs font-bold"
              >
                <span className={deepThinkMode ? "text-[#0070F3]" : ""}>
                  {isAr ? "فكّر بعمق أكبر" : "Think Deeper"}
                </span>
                <span className={`p-2 rounded-full ${deepThinkMode ? "bg-[#0070F3] text-white" : "wexk-input"}`}>
                  <Gauge strokeWidth={1.5} className="w-4 h-4" />
                </span>
              </button>
            </div>
          </div>
        )}

        {/* شريط الكتابة أو شريط التسجيل الصوتي الاحترافي */}
        <div className="p-3 pb-5 space-y-2">
          {(pendingAttachment || deepThinkMode || editingMsgId) && (
            <div className="flex flex-wrap items-center gap-2 px-2">
              {editingMsgId && (
                <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 text-[11px] font-bold flex items-center gap-1.5">
                  <span>{isAr ? "تعديل الرسالة" : "Editing message"}</span>
                  <button onClick={() => { setEditingMsgId(null); setAiInput(""); }}><X className="w-3 h-3" /></button>
                </span>
              )}
              {pendingAttachment && (
                <div className="px-3 py-1.5 rounded-2xl wexk-surface flex items-center gap-2 text-xs">
                  {pendingAttachment.previewUrl ? (
                    <img src={pendingAttachment.previewUrl} alt="preview" className="w-7 h-7 rounded-lg object-cover" />
                  ) : (
                    <Paperclip strokeWidth={1.5} className="w-4 h-4 text-[#0070F3]" />
                  )}
                  <span className="max-w-[140px] truncate font-semibold">{pendingAttachment.name}</span>
                  <button onClick={() => setPendingAttachment(null)} className="text-rose-400">
                    <X strokeWidth={2} className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {deepThinkMode && (
                <span className="px-3 py-1 rounded-full bg-[#0070F3]/15 text-[#0070F3] text-[11px] font-bold flex items-center gap-1">
                  <Gauge strokeWidth={1.8} className="w-3.5 h-3.5" />
                  <span>{isAr ? "تفكير عميق" : "Deep Think"}</span>
                </span>
              )}
            </div>
          )}

          {isRecordingVoice ? (
            <div className="h-14 wexk-surface border border-rose-500/40 rounded-full px-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsRecordingVoice(false)}
                className="w-10 h-10 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center"
                title={isAr ? "إلغاء" : "Cancel"}
              >
                <Trash2 strokeWidth={1.8} className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span>{isAr ? "جاري التسجيل..." : "Recording..."}</span>
                <span className="font-mono">{voiceRecSeconds}s</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const dur = Math.max(1, voiceRecSeconds);
                  setIsRecordingVoice(false);
                  sendAiMessage(
                    isAr
                      ? `رسالة صوتية (${dur} ثوانٍ): ساعدني في تنظيم خطوات عملي القادمة`
                      : `Voice note (${dur}s): Help me organize my next steps`
                  );
                }}
                className="w-10 h-10 rounded-full bg-[#0070F3] text-white flex items-center justify-center"
              >
                <Send strokeWidth={1.8} className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="h-14 wexk-surface rounded-full px-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAttachMenu(!showAttachMenu)}
                className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center shrink-0"
              >
                <Plus strokeWidth={1.8} className="w-5 h-5" />
              </button>

              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendAiMessage()}
                placeholder={
                  pendingAttachment
                    ? isAr ? "اكتب سؤالك حول هذا المرفق..." : "Ask about this attachment..."
                    : isAr ? "اسأل WEXK AI أو اطلب إنشاء صورة/ملف..." : "Ask WEXK AI or generate image/file..."
                }
                className="flex-1 min-w-0 bg-transparent text-sm focus:outline-none select-text"
              />

              <button
                type="button"
                onClick={() => setIsRecordingVoice(true)}
                className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center shrink-0"
              >
                <Mic strokeWidth={1.6} className="w-5 h-5" />
              </button>

              {aiInput.trim() || pendingAttachment ? (
                <button
                  type="button"
                  onClick={() => sendAiMessage()}
                  className="w-10 h-10 rounded-full bg-[#0070F3] text-white flex items-center justify-center shrink-0"
                >
                  <Send strokeWidth={1.8} className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startLiveVoiceSession}
                  className="w-10 h-10 rounded-full bg-[#0070F3] text-white flex items-center justify-center shrink-0"
                >
                  <AudioLines strokeWidth={1.8} className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-y-auto px-4 pt-4 pb-28 space-y-6">
      <div className="p-4 rounded-[26px] bg-gradient-to-br from-[#0A1024] via-[#0D0D14] to-[#080B16] border border-[#0070F3]/35 shadow-[0_12px_40px_rgba(0,112,243,0.18)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div
            onClick={() => setIsAiFullPage(true)}
            className="w-24 h-24 rounded-2xl relative flex items-center justify-center shrink-0 cursor-pointer"
          >
            <div className="absolute inset-0 rounded-full bg-[#0070F3]/25 blur-xl" />
            <GlowingRobotIcon className="w-24 h-24 relative z-10" />
          </div>

          <div onClick={() => setIsAiFullPage(true)} className="flex-1 text-end space-y-1.5 cursor-pointer">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-semibold text-blue-200">
              <Sparkles strokeWidth={1.6} className="w-3 h-3 text-[#38BDF8]" />
              <span>{isAr ? "مساعدك الشخصي" : "Personal Assistant"}</span>
            </span>
            <h2 className="text-lg font-extrabold text-white leading-snug">
              AI Co-Founder
            </h2>
            <p className="text-xs text-blue-200/80">
              {isAr ? "اسأل، وتعلّم، وتطوّر" : "Ask, learn, and build faster"}
            </p>
          </div>
        </div>

        <div className="h-12 rounded-full bg-black/60 border border-white/15 px-2 flex items-center gap-2">
          <button
            type="button"
            onClick={handleHeroAsk}
            className="w-9 h-9 rounded-full bg-[#3B82F6] hover:bg-[#0070F3] text-white flex items-center justify-center shrink-0 transition"
          >
            <ArrowUp strokeWidth={2.2} className="w-4 h-4" />
          </button>
          <input
            value={quickHeroQuestion}
            onChange={(e) => setQuickHeroQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleHeroAsk()}
            placeholder={isAr ? "اطرح سؤالك هنا..." : "Ask your question here..."}
            className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder-blue-200/50 px-2 focus:outline-none select-text"
          />
        </div>
      </div>

      <div className="text-center space-y-4 pt-1">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight">
            {isAr ? "وضع التركيز" : "Focus Mode"}
          </h1>
          <p className="text-xs wexk-muted">
            {isAr ? "ركّز على ما يهمك .. ودع الباقي لنا" : "Focus on what matters .. leave the rest to us"}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center p-1 rounded-full wexk-surface">
            {([25, 50, 90] as const).map((m) => (
              <button
                key={m}
                onClick={() => handleDurationChange(m)}
                className={`px-5 py-1.5 rounded-full text-xs font-mono font-bold transition ${
                  durationMins === m ? "btn-contrast" : "wexk-muted"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 rounded-full wexk-surface">
            {[
              { id: "none", label: isAr ? "صمت" : "Mute" },
              { id: "rain", label: isAr ? "مطر" : "Rain" },
              { id: "cafe", label: isAr ? "مقهى" : "Cafe" },
            ].map((sd) => (
              <button
                key={sd.id}
                onClick={() => {
                  const nextSound = sd.id as any;
                  setAmbientSound(nextSound);
                  if (timerRunning) startAmbientAudio(nextSound, true);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition flex items-center gap-1 ${
                  ambientSound === sd.id ? "bg-[#0070F3] text-white" : "wexk-muted"
                }`}
              >
                {sd.id === "none" ? <VolumeX strokeWidth={1.5} className="w-3 h-3" /> : <Volume2 strokeWidth={1.5} className="w-3 h-3" />}
                <span>{sd.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative w-52 h-52 mx-auto flex items-center justify-center">
        <svg className="w-full h-full -rotate-90 drop-shadow-[0_0_24px_rgba(0,112,243,0.22)]" viewBox="0 0 220 220">
          <circle cx="110" cy="110" r={radius} stroke="currentColor" strokeOpacity="0.12" strokeWidth="3.5" fill="none" />
          <circle
            cx="110" cy="110" r={radius}
            stroke={lightMode ? "#09090B" : "#FFFFFF"}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-light font-mono tracking-wider tabular-nums" dir="ltr">
            {mins}:{secs}
          </span>
          <span className="text-xs mt-1 wexk-muted">{isAr ? "دقيقة" : "min"}</span>
        </div>
      </div>

      {sessionDone && (
        <div className="p-5 rounded-2xl wexk-surface border-[#0070F3]/40 space-y-3 text-center">
          <div className="text-[11px] font-bold text-[#0070F3] uppercase tracking-wider">
            WEXK Proof of Work
          </div>
          <div className="text-base font-bold">
            {isAr ? `أتممت ${durationMins} دقيقة من العمل العميق` : `Completed ${durationMins}m of Deep Focus`}
          </div>
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => {
                setCardShared(true);
                setTimeout(() => setCardShared(false), 2500);
              }}
              className="flex-1 btn-primary py-2.5 text-xs flex items-center justify-center gap-1.5"
            >
              {cardShared ? <Check strokeWidth={2} className="w-4 h-4" /> : <Share2 strokeWidth={1.8} className="w-4 h-4" />}
              <span>{cardShared ? (isAr ? "تمت المشاركة" : "Shared") : isAr ? "مشاركة بطاقة الإنجاز" : "Share Build Card"}</span>
            </button>
            <button onClick={() => setSessionDone(false)} className="px-4 py-2.5 rounded-full wexk-input text-xs font-bold">
              {isAr ? "إغلاق" : "Close"}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="relative flex items-center">
          <SlidersHorizontal strokeWidth={1.5} className="w-4 h-4 wexk-muted absolute left-5 pointer-events-none" />
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder={isAr ? "اختر مشروعاً أو مهمة" : "Choose a project or task"}
            className="w-full h-13 wexk-surface rounded-full px-6 text-sm text-center focus:outline-none focus:border-[#0070F3] select-text"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const nextState = !timerRunning;
              setTimerRunning(nextState);
              startAmbientAudio(ambientSound, nextState);
            }}
            className="flex-1 h-14 btn-contrast text-base flex items-center justify-center gap-2"
          >
            {timerRunning ? <Pause strokeWidth={2} className="w-4 h-4" /> : <Play strokeWidth={2} className="w-4 h-4" />}
            <span>{timerRunning ? (isAr ? "إيقاف مؤقت" : "Pause") : isAr ? "ابدأ التركيز" : "Start Focus"}</span>
          </button>
          {timerRunning && (
            <button
              onClick={() => {
                setTimerRunning(false);
                startAmbientAudio("none", false);
                setSecondsLeft(durationMins * 60);
              }}
              className="w-14 h-14 rounded-full wexk-surface flex items-center justify-center"
            >
              <RotateCcw strokeWidth={1.5} className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
