"use client";

import React, { useState } from "react";
import {
  Zap, MapPin, Repeat, Users, ArrowUpLeft, CheckCircle2,
  Sparkles, Radio, Coffee, BatteryCharging, Wifi
} from "lucide-react";

export interface RadarNode {
  id: string;
  name: string;
  handle: string;
  city: string;
  isExpat?: boolean;
  task: string;
  remainingMin: number;
  hub?: string;
  powerStable: boolean;
  verified: boolean;
  angleDeg: number;
  orbit: 1 | 2;
}

export interface ExecutionPost {
  id: string;
  author: string;
  handle: string;
  city: string;
  isExpat?: boolean;
  template: "problem" | "build" | "partner";
  skillSwap?: string;
  hubLocation?: string;
  content: string;
  time: string;
  endorsements: number;
  endorsed?: boolean;
  verified?: boolean;
}

interface HomeRadarProps {
  lang?: "ar" | "en";
  userName: string;
  userHandle: string;
  userCity: string;
  isFocusingNow: boolean;
  currentMission: string;
  powerStable: boolean;
  onTogglePower: () => void;
  posts: ExecutionPost[];
  onEndorsePost: (id: string) => void;
  onOpenWarRoom: (title: string, partnerName: string, partnerHandle: string) => void;
  onStartFocusQuick: () => void;
}

const ACTIVE_SYRIAN_NODES: RadarNode[] = [
  {
    id: "n1",
    name: "سامر الحسن",
    handle: "@samer_dev",
    city: "دمشق وريفها",
    task: "بناء واجهة دفع إلكتروني بـ Next.js",
    remainingMin: 24,
    hub: "مقهى الروضة - دمشق",
    powerStable: true,
    verified: true,
    angleDeg: 35,
    orbit: 1,
  },
  {
    id: "n2",
    name: "ليان الشامي",
    handle: "@layan_ui",
    city: "دمشق وريفها",
    task: "تصميم هوية وتجربة مستخدم لتطبيق صحي",
    remainingMin: 38,
    hub: "مساحة عمل المزة - دمشق",
    powerStable: true,
    verified: true,
    angleDeg: 165,
    orbit: 1,
  },
  {
    id: "n3",
    name: "طارق الحلبي",
    handle: "@tareq_ai",
    city: "حلب",
    task: "تدريب نموذج ذكاء اصطناعي لخدمة العملاء",
    remainingMin: 19,
    hub: "الجميلية - حلب",
    powerStable: false,
    verified: true,
    angleDeg: 280,
    orbit: 2,
  },
  {
    id: "n4",
    name: "كريم الدمشقي",
    handle: "@karim_de",
    city: "مغترب سوري (الخارج)",
    isExpat: true,
    task: "أبحث عن شريك تقني في دمشق لإطلاق منصة SaaS",
    remainingMin: 45,
    hub: "برلين • متصل مع دمشق",
    powerStable: true,
    verified: true,
    angleDeg: 110,
    orbit: 2,
  },
];

export function HomeRadar({
  lang = "ar",
  userName,
  userHandle,
  userCity,
  isFocusingNow,
  currentMission,
  powerStable,
  onTogglePower,
  posts,
  onEndorsePost,
  onOpenWarRoom,
  onStartFocusQuick,
}: HomeRadarProps) {
  const isAr = lang === "ar";
  const [geoFilter, setGeoFilter] = useState<"local" | "syria" | "expat">("local");
  const [selectedNode, setSelectedNode] = useState<RadarNode | null>(ACTIVE_SYRIAN_NODES[0]);
  const [pulseToast, setPulseToast] = useState("");

  const filteredNodes = ACTIVE_SYRIAN_NODES.filter((n) => {
    if (geoFilter === "local") return n.city === userCity || userCity.includes("دمشق");
    if (geoFilter === "expat") return n.isExpat;
    return true;
  });

  const filteredPosts = posts.filter((p) => {
    if (geoFilter === "local") return p.city === userCity || userCity.includes("دمشق");
    if (geoFilter === "expat") return p.isExpat;
    return true;
  });

  const sendEncouragementPulse = (node: RadarNode) => {
    setPulseToast(
      isAr
        ? `⚡ أرسلت موجة تشجيع صامتة إلى ${node.name} دون قطع تركيزه!`
        : `⚡ Sent silent focus wave to ${node.name}!`
    );
    setTimeout(() => setPulseToast(""), 2600);
  };

  const templateBadge = (tpl: ExecutionPost["template"]) => {
    if (tpl === "problem") {
      return {
        label: isAr ? "مشكلة / تحدي تقني" : "Problem / Challenge",
        cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
      };
    }
    if (tpl === "partner") {
      return {
        label: isAr ? "طلب شريك / فريق" : "Partner / Team",
        cls: "bg-[#0070F3]/15 text-[#38BDF8] border-[#0070F3]/30",
      };
    }
    return {
      label: isAr ? "بناء علني • إنجاز" : "Build in Public",
      cls: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30",
    };
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="px-4 pt-3 pb-28 space-y-4">
      {/* كبسولة الحالة العلوية (Dynamic Status Pill) */}
      <div className="p-2.5 rounded-2xl wexk-surface flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isFocusingNow ? "bg-[#10B981] animate-ping" : "bg-[#0070F3]"}`} />
          <span className="text-xs font-bold truncate">
            {isFocusingNow
              ? `${isAr ? "على الرادار الآن:" : "On Radar:"} ${currentMission}`
              : `${isAr ? "أهلاً" : "Welcome"} ${userName} • ${userCity}`}
          </span>
        </div>

        {/* مؤشر حالة الكهرباء والإنترنت بضغطة واحدة */}
        <button
          type="button"
          onClick={onTogglePower}
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shrink-0 border transition ${
            powerStable
              ? "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30"
              : "bg-amber-500/15 text-amber-400 border-amber-500/30"
          }`}
          title={isAr ? "اضغط لتبديل حالة الطاقة والاتصال" : "Toggle Power & Net Status"}
        >
          {powerStable ? <Wifi className="w-3 h-3" /> : <BatteryCharging className="w-3 h-3" />}
          <span>{powerStable ? (isAr ? "مستقر" : "Stable") : isAr ? "باقة/بطارية" : "Low Power"}</span>
        </button>
      </div>

      {/* شريط التصفية الجغرافي السريع (Geo-Filter Pills) */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full wexk-surface text-xs font-bold">
        <button
          type="button"
          onClick={() => setGeoFilter("local")}
          className={`py-2 rounded-full transition truncate px-2 ${
            geoFilter === "local" ? "btn-primary" : "wexk-muted"
          }`}
        >
          {userCity.split(" ")[0]}
        </button>
        <button
          type="button"
          onClick={() => setGeoFilter("syria")}
          className={`py-2 rounded-full transition ${
            geoFilter === "syria" ? "btn-primary" : "wexk-muted"
          }`}
        >
          {isAr ? "كل سوريا" : "All Syria"}
        </button>
        <button
          type="button"
          onClick={() => setGeoFilter("expat")}
          className={`py-2 rounded-full transition ${
            geoFilter === "expat" ? "btn-primary" : "wexk-muted"
          }`}
        >
          {isAr ? "المغتربون" : "Diaspora"}
        </button>
      </div>

      {/* مؤشر أماكن العمل الواقعية الحية (Live Co-Working Hubs Ticker) */}
      <div className="px-3.5 py-2 rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 min-w-0 text-[#10B981] font-bold">
          <Coffee className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {isAr
              ? "4 أعضاء يعملون الآن في مقهى الروضة ومساحة عمل المزة - دمشق"
              : "4 builders focusing live at Al-Rawda & Mezzeh Hubs - Damascus"}
          </span>
        </div>
        <button
          type="button"
          onClick={onStartFocusQuick}
          className="text-white bg-[#10B981] px-2.5 py-0.5 rounded-full font-extrabold shrink-0"
        >
          {isAr ? "+ انضم" : "+ Join"}
        </button>
      </div>

      {/* القبة المدارية الحية (3D Orbital Radar) */}
      <div className="rounded-3xl wexk-surface p-4 relative overflow-hidden">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
            <Radio className="w-4 h-4 text-[#0070F3]" />
            <span>{isAr ? "الرادار المداري الحي (3D)" : "3D Live Execution Radar"}</span>
          </div>
          <span className="text-[11px] font-mono text-[#10B981]">
            {filteredNodes.length + (isFocusingNow ? 1 : 0)} {isAr ? "يعملون الآن" : "Active"}
          </span>
        </div>

        {/* مشهد الرادار ثلاثي الأبعاد */}
        <div className="radar-stage h-48 flex items-center justify-center relative">
          <div className="radar-plane w-44 h-44 rounded-full border border-[#0070F3]/35 relative flex items-center justify-center shadow-[0_0_50px_rgba(0,112,243,0.18)]">
            {/* المدار الداخلي */}
            <div className="w-28 h-28 rounded-full border border-dashed border-[#10B981]/40 animate-orbit-cw absolute" />
            {/* المدار الخارجي */}
            <div className="w-40 h-40 rounded-full border border-white/10 animate-orbit-ccw absolute" />

            {/* النواة المركزية */}
            <div className="w-9 h-9 rounded-full bg-[#0070F3] text-white flex items-center justify-center font-extrabold text-xs shadow-[0_0_25px_#0070F3] z-10">
              W
            </div>

            {/* كرات الطاقة للمستخدمين العاملين */}
            {filteredNodes.map((node) => {
              const rad = (node.angleDeg * Math.PI) / 180;
              const radius = node.orbit === 1 ? 52 : 76;
              const x = Math.cos(rad) * radius;
              const y = Math.sin(rad) * radius;
              const isSelected = selectedNode?.id === node.id;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNode(node)}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-extrabold transition z-20 ${
                    isSelected
                      ? "bg-[#10B981] text-black scale-125 ring-4 ring-[#10B981]/30"
                      : "bg-[#161C2C] text-white border border-[#0070F3]/60 hover:scale-110"
                  }`}
                >
                  {node.name[0]}
                  <span
                    className={`w-2 h-2 rounded-full absolute -top-0.5 -right-0.5 ${
                      node.powerStable ? "bg-[#10B981]" : "bg-amber-400"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* بطاقة الشخص المحدد على الرادار */}
        {selectedNode && (
          <div className="mt-1 p-3 rounded-2xl bg-black/45 border border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#0070F3]/20 text-[#38BDF8] flex items-center justify-center font-bold text-xs shrink-0">
                  {selectedNode.name[0]}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs font-extrabold text-white truncate">
                    <span>{selectedNode.name}</span>
                    {selectedNode.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0070F3] shrink-0" />}
                  </div>
                  <div className="text-[10px] wexk-muted truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#10B981]" />
                    <span>{selectedNode.hub || selectedNode.city}</span>
                  </div>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] text-[10px] font-mono font-bold shrink-0">
                {selectedNode.remainingMin}m
              </span>
            </div>

            <p className="text-xs text-zinc-200 leading-relaxed">
              {isAr ? "يعمل الآن على:" : "Building:"} <span className="font-bold">{selectedNode.task}</span>
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => sendEncouragementPulse(selectedNode)}
                className="flex-1 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-bold flex items-center justify-center gap-1 transition"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{isAr ? "أرسل موجة تشجيع" : "Send Focus Wave"}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenWarRoom(selectedNode.task, selectedNode.name, selectedNode.handle)}
                className="flex-1 py-2 rounded-xl bg-[#0070F3] text-white text-[11px] font-bold flex items-center justify-center gap-1 transition"
              >
                <Users className="w-3.5 h-3.5" />
                <span>{isAr ? "طاولة عمل" : "War-Room"}</span>
              </button>
            </div>
          </div>
        )}

        {pulseToast && (
          <div className="mt-2 p-2 rounded-xl bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-[11px] font-bold text-center">
            {pulseToast}
          </div>
        )}
      </div>

      {/* ساحة المشاريع وتبادل المهارات (Execution Feed) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-extrabold text-zinc-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0070F3]" />
            <span>{isAr ? "ساحة المشاريع وتبادل المهارات" : "Execution & Skill Swap Arena"}</span>
          </h2>
          <span className="text-[11px] wexk-muted">{filteredPosts.length}</span>
        </div>

        {filteredPosts.map((post) => {
          const badge = templateBadge(post.template);
          return (
            <div key={post.id} className="p-4 rounded-3xl wexk-surface space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center font-extrabold text-xs shrink-0">
                    {post.author[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-xs font-extrabold text-white truncate">
                      <span>{post.author}</span>
                      {post.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0070F3] shrink-0" />}
                    </div>
                    <div className="text-[11px] wexk-muted truncate">
                      {post.city} • {post.time}
                    </div>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed whitespace-pre-line">
                {post.content}
              </p>

              {/* وسم تبادل المهارات الذهبي (Skill Swap Tag) */}
              {post.skillSwap && (
                <div className="px-3 py-2 rounded-xl bg-amber-500/12 border border-amber-500/30 flex items-center gap-2 text-[11px] text-amber-300 font-bold">
                  <Repeat className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAr ? `تبادل مهارة: ${post.skillSwap}` : `Skill Swap: ${post.skillSwap}`}</span>
                </div>
              )}

              {post.hubLocation && (
                <div className="flex items-center gap-1 text-[11px] text-[#10B981] font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{post.hubLocation}</span>
                </div>
              )}

              <div className="pt-2 border-t wexk-divider flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onEndorsePost(post.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition ${
                    post.endorsed
                      ? "bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40"
                      : "wexk-input text-zinc-300"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isAr ? `تأييد الإنجاز (${post.endorsements})` : `Proof (${post.endorsements})`}</span>
                </button>

                {post.handle !== userHandle && (
                  <button
                    type="button"
                    onClick={() => onOpenWarRoom(post.content.slice(0, 32), post.author, post.handle)}
                    className="px-4 py-1.5 rounded-full btn-primary text-[11px] flex items-center gap-1"
                  >
                    <span>{isAr ? "افتح طاولة عمل" : "Open War-Room"}</span>
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
