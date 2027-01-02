"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight, Users, CheckSquare, Square, Clock, Code2,
  CheckCircle2, Edit3, Link2, Send, Plus, Copy, Check,
  Wifi, BatteryCharging, Sparkles, ChevronDown, ChevronUp, X
} from "lucide-react";

export interface WarRoomMessage {
  id: string;
  sender: string;
  isMe: boolean;
  time: string;
  blockType: "text" | "code" | "decision" | "deliverable";
  content: string;
  decisionStatus?: "pending" | "approved" | "revision";
}

export interface WarRoomTask {
  id: string;
  text: string;
  done: boolean;
}

export interface WarRoomTable {
  id: string;
  title: string;
  city: string;
  members: string[];
  maxMembers: 4;
  agreement: {
    deliverable: string;
    duration: string;
    exchange: string;
  };
  autoCloseHours: number;
  partnerStable: boolean;
  tasks: WarRoomTask[];
  messages: WarRoomMessage[];
}

interface WarRoomMessagesProps {
  lang?: "ar" | "en";
  userName: string;
  userCity: string;
  tables: WarRoomTable[];
  setTables: React.Dispatch<React.SetStateAction<WarRoomTable[]>>;
  activeTableId: string | null;
  setActiveTableId: (id: string | null) => void;
}

export const INITIAL_WAR_ROOMS: WarRoomTable[] = [
  {
    id: "wr-1",
    title: "تطوير نواة WEXK سوريا",
    city: "دمشق وريفها",
    members: ["مؤسس WEXK", "سامر الحسن", "ليان الشامي"],
    maxMembers: 4,
    agreement: {
      deliverable: "إطلاق الواجهة الكربونية ونظام الرادار 3D",
      duration: "48 ساعة",
      exchange: "شراكة تأسيسية + توثيق إنجاز",
    },
    autoCloseHours: 24,
    partnerStable: true,
    tasks: [
      { id: "wt1", text: "ضبط الرادار المداري ثلاثي الأبعاد", done: true },
      { id: "wt2", text: "تفعيل العمل بدون إنترنت (PWA)", done: true },
      { id: "wt3", text: "اختبار المزامنة السحابية على الجوال", done: false },
    ],
    messages: [
      {
        id: "m1",
        sender: "سامر الحسن",
        isMe: false,
        time: "16:40",
        blockType: "decision",
        content: "هل نعتمد الوضع الداكن الكربوني الموحد لتوفير بطارية الهاتف في سوريا؟",
        decisionStatus: "approved",
      },
      {
        id: "m2",
        sender: "ليان الشامي",
        isMe: false,
        time: "16:45",
        blockType: "deliverable",
        content: "تم رفع أيقونة التطبيق المقصوصة وملف الهوية البصرية النهائية.",
      },
    ],
  },
  {
    id: "wr-2",
    title: "نقاش المبرمجين في دمشق • Next.js & AI",
    city: "دمشق وريفها",
    members: ["طارق الحلبي", "نور الدين"],
    maxMembers: 4,
    agreement: {
      deliverable: "حل مشكلة اتصال API على الإنترنت المحدود",
      duration: "24 ساعة",
      exchange: "تبادل خبرة برمجية",
    },
    autoCloseHours: 18,
    partnerStable: false,
    tasks: [
      { id: "wt21", text: "تقليل حجم الحزم إلى أقل من 120KB", done: true },
      { id: "wt22", text: "تفعيل التخزين المحلي المؤقت", done: false },
    ],
    messages: [
      {
        id: "m21",
        sender: "طارق الحلبي",
        isMe: false,
        time: "15:20",
        blockType: "code",
        content: `const syncOffline = () => {\n  localStorage.setItem("wexk_queue", JSON.stringify(tasks));\n};`,
      },
    ],
  },
  {
    id: "wr-3",
    title: "تبادل مهارات التصميم والبرمجة (دمشق ↔ برلين)",
    city: "مغترب سوري (الخارج)",
    members: ["كريم الدمشقي", "ريم العلي"],
    maxMembers: 4,
    agreement: {
      deliverable: "تصميم واجهة متجر مقابل برمجة صفحة هبوط",
      duration: "3 أيام",
      exchange: "تبادل مهارات (Skill Barter)",
    },
    autoCloseHours: 24,
    partnerStable: true,
    tasks: [
      { id: "wt31", text: "اعتماد الألوان والخطوط العربية", done: true },
      { id: "wt32", text: "تسليم النسخة الأولية للمراجعة", done: false },
    ],
    messages: [
      {
        id: "m31",
        sender: "كريم الدمشقي",
        isMe: false,
        time: "14:10",
        blockType: "text",
        content: "أهلاً! جاهز للبدء بجلسة عمل مشتركة لمدة 25 دقيقة الآن لإنهاء الصفحة الأولى.",
      },
    ],
  },
];

export function WarRoomMessages({
  lang = "ar",
  userName,
  userCity,
  tables,
  setTables,
  activeTableId,
  setActiveTableId,
}: WarRoomMessagesProps) {
  const isAr = lang === "ar";
  const [headerExpanded, setHeaderExpanded] = useState(false);
  const [coFocusSeconds, setCoFocusSeconds] = useState<number | null>(null);
  const [inputText, setInputText] = useState("");
  const [blockMode, setBlockMode] = useState<"text" | "code" | "decision" | "deliverable">("text");
  const [showBlockPicker, setShowBlockPicker] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // إنشاء طاولة عمل جديدة
  const [showNewTableModal, setShowNewTableModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newExchange, setNewExchange] = useState("");

  useEffect(() => {
    if (coFocusSeconds === null) return;
    const t = setInterval(() => {
      setCoFocusSeconds((prev) => {
        if (prev === null || prev <= 1) return null;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [coFocusSeconds]);

  const activeTable = tables.find((t) => t.id === activeTableId) || null;

  const handleSendWorkBlock = () => {
    if (!inputText.trim() || !activeTable) return;
    const newMsg: WarRoomMessage = {
      id: `msg-${Date.now()}`,
      sender: userName,
      isMe: true,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      blockType: blockMode,
      content: inputText.trim(),
      decisionStatus: blockMode === "decision" ? "pending" : undefined,
    };

    setTables((prev) =>
      prev.map((tbl) =>
        tbl.id === activeTable.id
          ? {
              ...tbl,
              members: tbl.members.includes(userName) ? tbl.members : [...tbl.members, userName].slice(0, 4),
              messages: [...tbl.messages, newMsg],
            }
          : tbl
      )
    );
    setInputText("");
    setBlockMode("text");
    setShowBlockPicker(false);
  };

  const handleDecisionVote = (msgId: string, status: "approved" | "revision") => {
    if (!activeTable) return;
    setTables((prev) =>
      prev.map((tbl) =>
        tbl.id === activeTable.id
          ? {
              ...tbl,
              messages: tbl.messages.map((m) => (m.id === msgId ? { ...m, decisionStatus: status } : m)),
            }
          : tbl
      )
    );
  };

  const toggleTableTask = (taskId: string) => {
    if (!activeTable) return;
    setTables((prev) =>
      prev.map((tbl) =>
        tbl.id === activeTable.id
          ? {
              ...tbl,
              tasks: tbl.tasks.map((tk) => (tk.id === taskId ? { ...tk, done: !tk.done } : tk)),
            }
          : tbl
      )
    );
  };

  if (activeTable) {
    const doneCount = activeTable.tasks.filter((t) => t.done).length;
    const coMins = coFocusSeconds !== null ? String(Math.floor(coFocusSeconds / 60)).padStart(2, "0") : "25";
    const coSecs = coFocusSeconds !== null ? String(coFocusSeconds % 60).padStart(2, "0") : "00";

    return (
      <div dir={isAr ? "rtl" : "ltr"} className="min-h-[calc(100dvh-3.5rem)] flex flex-col justify-between px-4 pt-3 pb-28">
        {/* رأس غرفة التنفيذ + العقد المصغر القابل للطي */}
        <div className="space-y-2">
          <div className="pb-2.5 border-b wexk-divider flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setActiveTableId(null)}
                className="p-2 rounded-full wexk-surface shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white truncate">
                  <span className="truncate">{activeTable.title}</span>
                  {activeTable.partnerStable ? (
                    <Wifi className="w-3 h-3 text-[#10B981] shrink-0" />
                  ) : (
                    <BatteryCharging className="w-3 h-3 text-amber-400 shrink-0" />
                  )}
                </div>
                <div className="text-[10px] wexk-muted flex items-center gap-2">
                  <span>{activeTable.members.length}/4 {isAr ? "أعضاء" : "builders"}</span>
                  <span>•</span>
                  <span>{isAr ? `تُحفظ تلقائياً بعد ${activeTable.autoCloseHours}س` : `Auto-archive ${activeTable.autoCloseHours}h`}</span>
                </div>
              </div>
            </div>

            {/* زر وضع العمل المشترك الصامت (Co-Focus Sync) */}
            <button
              type="button"
              onClick={() => setCoFocusSeconds(coFocusSeconds === null ? 25 * 60 : null)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-mono font-extrabold flex items-center gap-1.5 shrink-0 transition ${
                coFocusSeconds !== null
                  ? "bg-[#10B981] text-black animate-pulse"
                  : "bg-[#0070F3]/20 border border-[#0070F3]/40 text-[#38BDF8]"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{coFocusSeconds !== null ? `${coMins}:${coSecs}` : isAr ? "تركيز 25د" : "25m Sync"}</span>
            </button>
          </div>

          {/* كبسولة العقد المصغر والمهام المشتركة */}
          <div className="rounded-2xl wexk-surface overflow-hidden">
            <button
              type="button"
              onClick={() => setHeaderExpanded(!headerExpanded)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold"
            >
              <div className="flex items-center gap-2 text-[#10B981]">
                <CheckSquare className="w-4 h-4" />
                <span>
                  {isAr
                    ? `العقد المصغر والمهام (${doneCount}/${activeTable.tasks.length})`
                    : `Micro-Agreement & Tasks (${doneCount}/${activeTable.tasks.length})`}
                </span>
              </div>
              {headerExpanded ? <ChevronUp className="w-4 h-4 wexk-muted" /> : <ChevronDown className="w-4 h-4 wexk-muted" />}
            </button>

            {headerExpanded && (
              <div className="px-3.5 pb-3 pt-1 border-t wexk-divider space-y-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-black/40 space-y-1 text-[11px]">
                  <div><span className="wexk-muted">{isAr ? "المخرج المطلوب:" : "Deliverable:"}</span> <span className="font-bold text-white">{activeTable.agreement.deliverable}</span></div>
                  <div><span className="wexk-muted">{isAr ? "المدة:" : "Duration:"}</span> <span className="font-bold text-[#38BDF8]">{activeTable.agreement.duration}</span> • <span className="wexk-muted">{isAr ? "المقابل:" : "Terms:"}</span> <span className="font-bold text-amber-300">{activeTable.agreement.exchange}</span></div>
                </div>

                <div className="space-y-1.5">
                  {activeTable.tasks.map((tk) => (
                    <button
                      key={tk.id}
                      type="button"
                      onClick={() => toggleTableTask(tk.id)}
                      className="w-full p-2 rounded-xl wexk-input flex items-center gap-2 text-start text-[11px]"
                    >
                      {tk.done ? <CheckSquare className="w-3.5 h-3.5 text-[#10B981]" /> : <Square className="w-3.5 h-3.5 text-zinc-500" />}
                      <span className={tk.done ? "line-through text-zinc-500" : "text-zinc-100"}>{tk.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ساحة رسائل وبطاقات التنفيذ */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3">
          {activeTable.messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.isMe ? "items-start" : "items-end"} space-y-1`}>
              <div className="text-[10px] wexk-muted px-1">
                {m.sender} • {m.time}
              </div>

              {m.blockType === "code" ? (
                <div className="max-w-[90%] w-full rounded-2xl bg-[#0B0F19] border border-[#0070F3]/40 overflow-hidden">
                  <div className="px-3 py-1.5 bg-white/5 flex items-center justify-between text-[10px] text-[#38BDF8] font-mono">
                    <span>CODE SNIPPET</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(m.content);
                        setCopiedId(m.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="flex items-center gap-1 text-white"
                    >
                      {copiedId === m.id ? <Check className="w-3 h-3 text-[#10B981]" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === m.id ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ الكود" : "Copy"}</span>
                    </button>
                  </div>
                  <pre dir="ltr" className="p-3 text-[11px] font-mono text-emerald-300 overflow-x-auto">
                    {m.content}
                  </pre>
                </div>
              ) : m.blockType === "decision" ? (
                <div className="max-w-[88%] p-3.5 rounded-2xl wexk-surface border border-amber-500/40 space-y-2.5">
                  <div className="text-[10px] font-extrabold text-amber-400">
                    {isAr ? "بطاقة قرار وموافقة" : "DECISION CARD"}
                  </div>
                  <p className="text-xs font-bold text-white leading-relaxed">{m.content}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDecisionVote(m.id, "approved")}
                      className={`flex-1 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 ${
                        m.decisionStatus === "approved"
                          ? "bg-[#10B981] text-black"
                          : "wexk-input text-zinc-300"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "موافق ✓" : "Approve ✓"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecisionVote(m.id, "revision")}
                      className={`flex-1 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 ${
                        m.decisionStatus === "revision"
                          ? "bg-amber-500 text-black"
                          : "wexk-input text-zinc-300"
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{isAr ? "تعديل ✎" : "Revise ✎"}</span>
                    </button>
                  </div>
                </div>
              ) : m.blockType === "deliverable" ? (
                <div className="max-w-[88%] p-3.5 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#10B981]">
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{isAr ? "تسليم مخرج / رابط عمل" : "DELIVERABLE"}</span>
                  </div>
                  <p className="text-xs text-white leading-relaxed break-all">{m.content}</p>
                </div>
              ) : (
                <div
                  className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    m.isMe ? "bg-[#0070F3] text-white" : "wexk-surface text-zinc-100"
                  }`}
                >
                  {m.content}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* شريط الكتابة الذكي مع بطاقات العمل */}
        <div className="pt-2 space-y-2">
          {showBlockPicker && (
            <div className="grid grid-cols-3 gap-1.5 p-2 rounded-2xl wexk-surface text-[11px] font-bold">
              <button
                type="button"
                onClick={() => { setBlockMode("code"); setShowBlockPicker(false); }}
                className="py-2 rounded-xl bg-[#0070F3]/20 text-[#38BDF8] flex items-center justify-center gap-1"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>{isAr ? "بطاقة كود" : "Code"}</span>
              </button>
              <button
                type="button"
                onClick={() => { setBlockMode("decision"); setShowBlockPicker(false); }}
                className="py-2 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isAr ? "طلب قرار" : "Decision"}</span>
              </button>
              <button
                type="button"
                onClick={() => { setBlockMode("deliverable"); setShowBlockPicker(false); }}
                className="py-2 rounded-xl bg-[#10B981]/20 text-[#10B981] flex items-center justify-center gap-1"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>{isAr ? "تسليم رابط" : "Deliverable"}</span>
              </button>
            </div>
          )}

          {blockMode !== "text" && (
            <div className="flex items-center justify-between px-3 py-1 rounded-full bg-[#0070F3]/15 text-[#38BDF8] text-[11px] font-bold">
              <span>
                {blockMode === "code"
                  ? isAr ? "وضع إرسال كود برمجي" : "Code Snippet Mode"
                  : blockMode === "decision"
                  ? isAr ? "وضع بطاقة قرار وموافقة" : "Decision Card Mode"
                  : isAr ? "وضع تسليم مخرج/رابط" : "Deliverable Mode"}
              </span>
              <button type="button" onClick={() => setBlockMode("text")}><X className="w-3.5 h-3.5" /></button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBlockPicker(!showBlockPicker)}
              className="w-11 h-11 rounded-full wexk-surface flex items-center justify-center text-[#38BDF8] shrink-0"
              title={isAr ? "إرسال بطاقة عمل" : "Insert Work Block"}
            >
              <Plus className="w-5 h-5" />
            </button>

            <input
              dir={blockMode === "code" ? "ltr" : "auto"}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendWorkBlock()}
              placeholder={
                blockMode === "code"
                  ? "Paste code snippet..."
                  : isAr ? "اكتب رسالة تنفيذية أو قراراً..." : "Write a work update..."
              }
              className="flex-1 min-w-0 h-11 wexk-input rounded-full px-4 text-xs focus:outline-none focus:border-[#0070F3]"
            />

            <button
              type="button"
              onClick={handleSendWorkBlock}
              className="w-11 h-11 rounded-full btn-primary flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="px-4 pt-3 pb-28 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-extrabold text-white">
            {isAr ? "طاولات العمل التنفيذية (War-Rooms)" : "Tactical Worktables"}
          </h1>
          <p className="text-[11px] wexk-muted">
            {isAr ? "فرق تنفيذ جادة (2–4 أعضاء) • تُحفظ المخرجات تلقائياً" : "Serious execution pods (2–4 builders)"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewTableModal(true)}
          className="px-4 py-2 btn-primary text-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? "طاولة جديدة" : "New Table"}</span>
        </button>
      </div>

      {/* قائمة الطاولات الحية (3D Stacked Worktables) */}
      <div className="space-y-3">
        {tables.map((tbl) => {
          const doneCount = tbl.tasks.filter((t) => t.done).length;
          const pct = tbl.tasks.length ? Math.round((doneCount / tbl.tasks.length) * 100) : 0;

          return (
            <button
              key={tbl.id}
              type="button"
              onClick={() => setActiveTableId(tbl.id)}
              className="w-full p-4 rounded-3xl wexk-surface hover:border-[#0070F3]/50 text-start space-y-3 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-white truncate">
                    <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                    <span className="truncate">{tbl.title}</span>
                  </div>
                  <div className="text-[11px] wexk-muted">
                    {tbl.city} • {tbl.agreement.exchange}
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-white/5 text-[11px] font-mono font-bold text-zinc-300 shrink-0 flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#0070F3]" />
                  <span>{tbl.members.length}/4</span>
                </span>
              </div>

              {/* شريط التقدم المصغر */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] wexk-muted">
                  <span>{isAr ? "تقدم المهام المشتركة" : "Shared Tasks Progress"}</span>
                  <span className="font-mono text-[#10B981]">{doneCount}/{tbl.tasks.length}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-[#10B981] rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* نافذة إنشاء طاولة عمل جديدة */}
      {showNewTableModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5" onClick={() => setShowNewTableModal(false)}>
          <div className="w-full max-w-sm rounded-3xl wexk-surface p-5 space-y-3.5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                <Sparkles className="w-4 h-4 text-[#0070F3]" />
                <span>{isAr ? "افتتاح طاولة تنفيذ جديدة" : "Open New Worktable"}</span>
              </div>
              <button type="button" onClick={() => setShowNewTableModal(false)}><X className="w-4 h-4 wexk-muted" /></button>
            </div>

            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={isAr ? "هدف الطاولة (مثال: بناء متجر إلكتروني)..." : "Table mission..."}
              className="w-full h-11 wexk-input rounded-2xl px-4 text-xs focus:outline-none"
            />
            <input
              value={newExchange}
              onChange={(e) => setNewExchange(e.target.value)}
              placeholder={isAr ? "المقابل (مثال: تبادل مهارات / شراكة)..." : "Terms / Skill swap..."}
              className="w-full h-11 wexk-input rounded-2xl px-4 text-xs focus:outline-none"
            />

            <button
              type="button"
              onClick={() => {
                if (!newTitle.trim()) return;
                const id = `wr-${Date.now()}`;
                setTables((prev) => [
                  {
                    id,
                    title: newTitle.trim(),
                    city: userCity,
                    members: [userName],
                    maxMembers: 4,
                    agreement: {
                      deliverable: newTitle.trim(),
                      duration: "48 ساعة",
                      exchange: newExchange.trim() || "تعاون وتبادل مهارات",
                    },
                    autoCloseHours: 24,
                    partnerStable: true,
                    tasks: [
                      { id: `t-${Date.now()}-1`, text: "تحديد خطة التنفيذ السريعة", done: false },
                      { id: `t-${Date.now()}-2`, text: "تسليم النسخة الأولية", done: false },
                    ],
                    messages: [],
                  },
                  ...prev,
                ]);
                setNewTitle("");
                setNewExchange("");
                setShowNewTableModal(false);
                setActiveTableId(id);
              }}
              className="w-full h-11 btn-primary text-xs"
            >
              {isAr ? "ابدأ الطاولة الآن" : "Launch War-Room"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
