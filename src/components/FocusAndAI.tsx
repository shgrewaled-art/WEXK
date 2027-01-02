"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play, Pause, RotateCcw, Zap, CheckCircle2, CloudOff, CloudCheck,
  Sparkles, Send, Search, Brain, Clock, ArrowUpLeft, Volume2, VolumeX,
  BatteryCharging, Wifi, CheckSquare, Square
} from "lucide-react";
import { askWexkAI } from "../lib/ask-ai";

interface FocusAndAIProps {
  lang?: "ar" | "en";
  userName: string;
  userCity: string;
  userSkills: string[];
  aiContextGoal: string;
  powerStable: boolean;
  onTogglePower: () => void;
  mission: string;
  setMission: (m: string) => void;
  isFocusing: boolean;
  setIsFocusing: (val: boolean) => void;
  onCompleteSession: (minutes: number, summary: string) => void;
  onPublishActionPost: (content: string, template: "problem" | "build" | "partner") => void;
}

interface MicroTask {
  id: string;
  text: string;
  done: boolean;
}

export function FocusAndAI({
  lang = "ar",
  userName,
  userCity,
  userSkills,
  aiContextGoal,
  powerStable,
  onTogglePower,
  mission,
  setMission,
  isFocusing,
  setIsFocusing,
  onCompleteSession,
  onPublishActionPost,
}: FocusAndAIProps) {
  const isAr = lang === "ar";
  const [subMode, setSubMode] = useState<"reactor" | "cofounder">("reactor");

  // إعدادات المؤقت والـ 3D Reactor
  const [durationMin, setDurationMin] = useState<25 | 50>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [soundMode, setSoundMode] = useState<"mute" | "rain" | "cafe">("mute");
  const [isOffline, setIsOffline] = useState(false);
  const [splittingMission, setSplittingMission] = useState(false);

  const [checklist, setChecklist] = useState<MicroTask[]>([
    { id: "t1", text: isAr ? "تحديد الهيكل الأساسي للمهمة" : "Define core structure", done: false },
    { id: "t2", text: isAr ? "بناء واختبار الجزء البرمجي الأهم" : "Build & test main logic", done: false },
    { id: "t3", text: isAr ? "توثيق النتيجة النهائية للجلسة" : "Document final output", done: false },
  ]);

  // نافذة إغلاق الجلسة (Session Debrief)
  const [showDebrief, setShowDebrief] = useState(false);
  const [debriefSummary, setDebriefSummary] = useState("");
  const [publishToRadar, setPublishToRadar] = useState(true);

  // حالة الشريك المؤسس الذكي (Sovereign AI Co-Founder)
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<{ id: string; role: "ai" | "user"; text: string }[]>([
    {
      id: "welcome-ai",
      role: "ai",
      text: isAr
        ? `أهلاً ${userName} من ${userCity}. أنا شريكك المؤسس السيادي؛ أقرأ مهاراتك (${userSkills.join("، ") || "بناء المنتجات"}) وجاهز لمطابقتك مع شركاء في سوريا أو تخطيط جلستك القادمة.`
        : `Welcome ${userName} from ${userCity}. Ready to match builders or plan your next 90-minute sprint.`,
    },
  ]);

  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateOnline = () => setIsOffline(!navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  // صوت محيطي خفيف بدون ملفات خارجية (Zero-Data Ambient Audio)
  useEffect(() => {
    if (soundMode === "mute" || !isFocusing) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * (soundMode === "rain" ? 0.025 : 0.015);
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = soundMode === "rain" ? 420 : 780;

      whiteNoise.connect(filter);
      filter.connect(ctx.destination);
      whiteNoise.start(0);
      audioCtxRef.current = ctx;
    } catch {}

    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [soundMode, isFocusing]);

  // عداد التركيز
  useEffect(() => {
    if (!isFocusing) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsFocusing(false);
          setDebriefSummary(mission || (isAr ? "إنجاز جلسة عمل مركزة" : "Completed focused sprint"));
          setShowDebrief(true);
          return durationMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isFocusing, durationMin, mission, isAr, setIsFocusing]);

  const handleSelectDuration = (mins: 25 | 50) => {
    setIsFocusing(false);
    setDurationMin(mins);
    setSecondsLeft(mins * 60);
  };

  const handleSplitMissionAI = async () => {
    const target = mission.trim() || aiContextGoal || (isAr ? "بناء ميزة جديدة في التطبيق" : "Build core feature");
    setSplittingMission(true);
    const prompt = `قسّم هذه المهمة إلى 3 خطوات قصيرة جداً (كل خطوة في سطر واحد من 5 كلمات فقط وبدون أرقام أو رموز): ${target}`;
    const res = await askWexkAI(prompt, "direct");
    const lines = res
      .split("\n")
      .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
      .filter((l) => l.length > 2)
      .slice(0, 3);

    if (lines.length >= 2) {
      setChecklist(lines.map((txt, idx) => ({ id: `ai-${Date.now()}-${idx}`, text: txt, done: false })));
    }
    setSplittingMission(false);
  };

  const handleRunAICard = async (promptText: string) => {
    if (!promptText.trim()) return;
    const userMsg = { id: `u-${Date.now()}`, role: "user" as const, text: promptText };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiInput("");
    setAiLoading(true);

    const contextHeader = `أنت الشريك المؤسس السيادي في منصة WEXK سوريا. المستخدم: ${userName} من ${userCity}، مهاراته: ${userSkills.join("، ")}. هدفه الحالي: ${aiContextGoal || mission || "بناء مشروع تقني"}. أجب باختصار عملي حاد وبدون مقدمات طويلة:\n`;
    const reply = await askWexkAI(contextHeader + promptText, "direct");

    setAiMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "ai", text: reply }]);
    setAiLoading(false);
  };

  const totalSeconds = durationMin * 60;
  const progress = Math.max(0, Math.min(1, secondsLeft / totalSeconds));
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsDisplay = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="px-4 pt-3 pb-28 space-y-4">
      {/* شريط التبديل العلوي السيادي (Segmented Control) */}
      <div className="grid grid-cols-2 p-1 rounded-full wexk-surface text-xs font-extrabold">
        <button
          type="button"
          onClick={() => setSubMode("reactor")}
          className={`py-2.5 rounded-full flex items-center justify-center gap-1.5 transition ${
            subMode === "reactor" ? "btn-primary" : "wexk-muted"
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{isAr ? "مفاعل التركيز (3D)" : "Focus Reactor"}</span>
        </button>

        <button
          type="button"
          onClick={() => setSubMode("cofounder")}
          className={`py-2.5 rounded-full flex items-center justify-center gap-1.5 transition ${
            subMode === "cofounder" ? "btn-contrast" : "wexk-muted"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#0070F3]" />
          <span>{isAr ? "AI Co-Founder" : "AI Co-Founder"}</span>
        </button>
      </div>

      {subMode === "reactor" ? (
        <div className="space-y-4">
          {/* شريط الحالة: الحفظ بدون إنترنت + حالة الكهرباء */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              {isOffline ? (
                <span className="text-amber-400 flex items-center gap-1">
                  <CloudOff className="w-3.5 h-3.5" />
                  <span>{isAr ? "يعمل بدون إنترنت (محفوظ محلياً)" : "Offline Mode (Saved Locally)"}</span>
                </span>
              ) : (
                <span className="text-[#10B981] flex items-center gap-1">
                  <CloudCheck className="w-3.5 h-3.5" />
                  <span>{isAr ? "مزامنة سحابية نشطة" : "Cloud Sync Active"}</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onTogglePower}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border ${
                powerStable
                  ? "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30"
                  : "bg-amber-500/15 text-amber-400 border-amber-500/30"
              }`}
            >
              {powerStable ? <Wifi className="w-3 h-3" /> : <BatteryCharging className="w-3 h-3" />}
              <span>{powerStable ? (isAr ? "طاقة مستقرة" : "Stable Power") : isAr ? "بطارية/باقة" : "Low Power"}</span>
            </button>
          </div>

          {/* الشريط الاستراتيجي الذكي (Smart Mission Bar) */}
          <div className="p-3 rounded-2xl wexk-surface space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                value={mission}
                onChange={(e) => setMission(e.target.value)}
                placeholder={isAr ? "ماذا ستنجز في هذه الجلسة؟ (يظهر على الرادار)..." : "What are you shipping this sprint?..."}
                className="flex-1 min-w-0 h-10 wexk-input rounded-xl px-3.5 text-xs focus:outline-none focus:border-[#0070F3]"
              />
              <button
                type="button"
                onClick={handleSplitMissionAI}
                disabled={splittingMission}
                className="px-3 h-10 rounded-xl bg-[#0070F3]/20 hover:bg-[#0070F3]/30 border border-[#0070F3]/40 text-[#38BDF8] text-[11px] font-extrabold flex items-center gap-1 shrink-0 transition"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{splittingMission ? "..." : isAr ? "قسّم" : "Split"}</span>
              </button>
            </div>

            {/* اختيار المدة */}
            <div className="grid grid-cols-2 gap-2">
              {([25, 50] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectDuration(m)}
                  className={`py-1.5 rounded-xl text-xs font-mono font-bold transition ${
                    durationMin === m ? "bg-white text-black" : "wexk-input wexk-muted"
                  }`}
                >
                  {m}:00 {isAr ? "دقيقة" : "MIN"}
                </button>
              ))}
            </div>
          </div>

          {/* مفاعل التركيز الزمني ثلاثي الأبعاد (Chronos 3D Torus Ring) */}
          <div className="rounded-3xl wexk-surface p-6 flex flex-col items-center justify-center relative overflow-hidden">
            {/* هالة التنفس المحيطية */}
            <div
              className={`w-56 h-56 rounded-full absolute pointer-events-none transition-all duration-1000 ${
                isFocusing
                  ? "bg-[#10B981]/15 blur-2xl animate-breathing-aura"
                  : "bg-[#0070F3]/10 blur-2xl"
              }`}
            />

            <div className="relative w-52 h-52 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 drop-shadow-[0_0_20px_rgba(16,185,129,0.35)]" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="12"
                  fill="transparent"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  stroke={isFocusing ? "#10B981" : "#0070F3"}
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-mono font-extrabold tracking-wider text-white">
                  {minsDisplay}:{secsDisplay}
                </span>
                <span className="text-[11px] font-bold text-[#10B981] mt-1">
                  {isFocusing
                    ? isAr ? "أنت ظاهر الآن على الرادار ⚡" : "Live on Radar ⚡"
                    : isAr ? "جاهز للإقلاع" : "Ready to Launch"}
                </span>
              </div>
            </div>

            {/* أزرار التحكم بالمفاعل */}
            <div className="flex items-center gap-3 mt-4 z-10">
              <button
                type="button"
                onClick={() => {
                  if (!mission.trim()) {
                    setMission(isAr ? "جلسة بناء وتركيز عميق" : "Deep Build Sprint");
                  }
                  setIsFocusing(!isFocusing);
                }}
                className={`px-7 h-12 rounded-full font-extrabold text-sm flex items-center gap-2 transition ${
                  isFocusing ? "bg-amber-500 text-black" : "btn-primary"
                }`}
              >
                {isFocusing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isFocusing ? (isAr ? "إيقاف مؤقت" : "Pause") : isAr ? "ابدأ الجلسة" : "Start Sprint"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFocusing(false);
                  setSecondsLeft(durationMin * 60);
                }}
                className="w-12 h-12 rounded-full wexk-input flex items-center justify-center text-zinc-300"
                title={isAr ? "إعادة ضبط" : "Reset"}
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFocusing(false);
                  setDebriefSummary(mission || (isAr ? "إنجاز جلسة عمل مركزة" : "Completed focused sprint"));
                  setShowDebrief(true);
                }}
                className="px-4 h-12 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-extrabold"
              >
                {isAr ? "إنهاء وتوثيق" : "Finish"}
              </button>
            </div>

            {/* موجات الصوت المكانية (Zero-Data Audio) */}
            <div className="grid grid-cols-3 gap-2 w-full mt-5 pt-4 border-t wexk-divider z-10">
              {[
                { id: "mute", label: isAr ? "صمت تام" : "Silence", icon: VolumeX },
                { id: "rain", label: isAr ? "مطر هادئ" : "Rain", icon: Volume2 },
                { id: "cafe", label: isAr ? "مقهى عمل" : "Hub", icon: Volume2 },
              ].map((snd) => {
                const Icon = snd.icon;
                const active = soundMode === snd.id;
                return (
                  <button
                    key={snd.id}
                    type="button"
                    onClick={() => setSoundMode(snd.id as any)}
                    className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition ${
                      active ? "bg-[#0070F3]/25 text-[#38BDF8] border border-[#0070F3]/40" : "wexk-input wexk-muted"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{snd.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* قائمة مهام الجلسة المصغرة (Micro-Checklist) */}
          <div className="p-4 rounded-3xl wexk-surface space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-white">
                {isAr ? "خطوات الإنجاز لهذه الجلسة" : "Sprint Micro-Checklist"}
              </span>
              <span className="text-[11px] font-mono text-[#10B981]">
                {checklist.filter((c) => c.done).length}/{checklist.length}
              </span>
            </div>

            {checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setChecklist((prev) =>
                    prev.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c))
                  )
                }
                className="w-full p-2.5 rounded-xl wexk-input flex items-center gap-2.5 text-start text-xs transition"
              >
                {item.done ? (
                  <CheckSquare className="w-4 h-4 text-[#10B981] shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-zinc-500 shrink-0" />
                )}
                <span className={item.done ? "line-through text-zinc-500" : "text-zinc-100"}>
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* الوضع الثاني: الشريك المؤسس السيادي (Sovereign AI Co-Founder) */
        <div className="space-y-3">
          {/* 3 بطاقات قرار فورية (Action Cards) */}
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() =>
                handleRunAICard(
                  isAr
                    ? `ابحث لي عن أفضل 3 شركاء تقنيين أو مصممين في ${userCity} أو المغتربين السوريين يكملون مهاراتي (${userSkills.join("، ")})`
                    : "Match me with 3 complementary Syrian builders"
                )
              }
              className="p-3 rounded-2xl wexk-surface hover:border-[#0070F3]/50 flex items-center justify-between text-start transition"
            >
              <div className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[#0070F3] shrink-0" />
                <span className="text-xs font-bold text-white">
                  {isAr ? "ابحث لي عن شريك مناسب في سوريا أو المغترب" : "Find complementary builder in Syria"}
                </span>
              </div>
              <ArrowUpLeft className="w-4 h-4 wexk-muted" />
            </button>

            <button
              type="button"
              onClick={() =>
                handleRunAICard(
                  isAr
                    ? `اختبر فكرة مشروعي (${aiContextGoal || mission || "منصة عمل سورية"}) بالمبادئ الأولى واكشف لي نقاط الضعف وكيف أتفوق فيها`
                    : "Critique my startup idea using First Principles"
                )
              }
              className="p-3 rounded-2xl wexk-surface hover:border-[#10B981]/50 flex items-center justify-between text-start transition"
            >
              <div className="flex items-center gap-2.5">
                <Brain className="w-4 h-4 text-[#10B981] shrink-0" />
                <span className="text-xs font-bold text-white">
                  {isAr ? "نقد فكرتي بالمبادئ الأولى (First Principles)" : "Critique my idea (First Principles)"}
                </span>
              </div>
              <ArrowUpLeft className="w-4 h-4 wexk-muted" />
            </button>

            <button
              type="button"
              onClick={() =>
                handleRunAICard(
                  isAr
                    ? `ابنِ لي خطة تنفيذ صارمة للـ 90 دقيقة القادمة لإنجاز: ${mission || aiContextGoal || "نسخة أولية سريعة"}`
                    : "Build a strict 90-minute execution plan"
                )
              }
              className="p-3 rounded-2xl wexk-surface hover:border-amber-500/50 flex items-center justify-between text-start transition"
            >
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs font-bold text-white">
                  {isAr ? "خطة تنفيذ صارمة للـ 90 دقيقة القادمة" : "90-minute strict execution plan"}
                </span>
              </div>
              <ArrowUpLeft className="w-4 h-4 wexk-muted" />
            </button>
          </div>

          {/* سجل غرفة القيادة الذكية */}
          <div className="space-y-2.5 max-h-[44dvh] overflow-y-auto py-1">
            {aiMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3.5 rounded-2xl text-xs leading-relaxed space-y-2.5 ${
                  msg.role === "user"
                    ? "bg-[#0070F3] text-white ms-8"
                    : "wexk-surface text-zinc-100 me-4"
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {/* أزرار التنفيذ المباشر داخل النظام */}
                {msg.role === "ai" && msg.id !== "welcome-ai" && (
                  <div className="flex items-center gap-2 pt-2 border-t wexk-divider">
                    <button
                      type="button"
                      onClick={() => onPublishActionPost(msg.text.slice(0, 220), "partner")}
                      className="px-3 py-1.5 rounded-full bg-[#0070F3]/20 text-[#38BDF8] text-[11px] font-bold"
                    >
                      {isAr ? "انشر هذا على الساحة الآن" : "Post to Arena"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMission(msg.text.slice(0, 48));
                        setSubMode("reactor");
                        setIsFocusing(true);
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#10B981]/20 text-[#10B981] text-[11px] font-bold"
                    >
                      {isAr ? "ابدأ المؤقت بهذه الخطة" : "Start Timer"}
                    </button>
                  </div>
                )}
              </div>
            ))}
            {aiLoading && (
              <div className="p-3 rounded-2xl wexk-surface text-xs text-[#38BDF8] animate-pulse">
                {isAr ? "الشريك المؤسس يحلل المعطيات..." : "Analyzing..."}
              </div>
            )}
          </div>

          {/* مربع الأوامر المباشر */}
          <div className="flex items-center gap-2 pt-1">
            <input
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRunAICard(aiInput)}
              placeholder={isAr ? "اسأل شريكك المؤسس أو اطلب خطة..." : "Ask your AI Co-Founder..."}
              className="flex-1 min-w-0 h-11 wexk-input rounded-full px-4 text-xs focus:outline-none focus:border-[#0070F3]"
            />
            <button
              type="button"
              onClick={() => handleRunAICard(aiInput)}
              className="w-11 h-11 rounded-full btn-primary flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* نافذة إغلاق وتوثيق الجلسة (Session Debrief Modal) */}
      {showDebrief && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="w-full max-w-sm rounded-3xl wexk-surface p-5 space-y-4">
            <div className="flex items-center gap-2 text-[#10B981] font-extrabold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>{isAr ? "تمت الجلسة! وثّق إنجازك الآن" : "Sprint Done! Log Proof of Work"}</span>
            </div>

            <textarea
              value={debriefSummary}
              onChange={(e) => setDebriefSummary(e.target.value)}
              rows={3}
              className="w-full wexk-input rounded-2xl p-3 text-xs leading-relaxed focus:outline-none"
              placeholder={isAr ? "ماذا أنجزت في هذه الجلسة؟" : "What did you ship?"}
            />

            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={publishToRadar}
                onChange={(e) => setPublishToRadar(e.target.checked)}
                className="accent-[#10B981]"
              />
              <span>{isAr ? "نشر التحديث في ساحة البناء العلني" : "Publish to Build-in-Public feed"}</span>
            </label>

            <button
              type="button"
              onClick={() => {
                onCompleteSession(durationMin, debriefSummary);
                if (publishToRadar && debriefSummary.trim()) {
                  onPublishActionPost(
                    isAr
                      ? `أنجزت للتو جلسة تركيز (${durationMin} دقيقة): ${debriefSummary}`
                      : `Completed ${durationMin}m focus sprint: ${debriefSummary}`,
                    "build"
                  );
                }
                setShowDebrief(false);
              }}
              className="w-full h-11 btn-primary text-xs"
            >
              {isAr ? "تثبيت الإنجاز وإضاءة عمودي الأخضر" : "Save Proof of Work"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
