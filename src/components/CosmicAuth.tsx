"use client";

import React, { useState, useEffect } from "react";
import { Check, Sparkles, MapPin, ShieldCheck } from "lucide-react";
import { InstallAppBanner } from "./InstallAppBanner";

export interface AuthUserData {
  userName: string;
  userHandle: string;
  city: string;
  selectedSkills: string[];
  primaryGoal: string;
  detectedLang?: "ar" | "en";
  isFounder?: boolean;
  email?: string;
  isExpat?: boolean;
}

interface CosmicAuthProps {
  lightMode?: boolean;
  onSuccess: (data: AuthUserData) => void;
}

interface StoredAccount {
  userName: string;
  userHandle: string;
  email: string;
  password: string;
  city: string;
  skills: string[];
  isFounder?: boolean;
  isExpat?: boolean;
}

const FOUNDER_EMAILS = ["shgrewaled@gamil.com", "shgrewaled@gmail.com"];

export const SYRIAN_LOCATIONS = [
  "دمشق وريفها",
  "حلب",
  "حمص",
  "اللاذقية",
  "طرطوس",
  "حماة",
  "السويداء",
  "درعا",
  "دير الزور",
  "إدلب",
  "الحسكة",
  "الرقة",
  "القنيطرة",
  "مغترب سوري (الخارج)",
];

export function CosmicAuth({ onSuccess }: CosmicAuthProps) {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const isAr = lang === "ar";

  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem("wexk_sovereign_clean_v1")) {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith("wexk_")) localStorage.removeItem(k);
      });
      localStorage.setItem("wexk_sovereign_clean_v1", "true");
    }
  }, []);

  const [step, setStep] = useState<"gate" | "onboarding">("gate");
  const [mode, setMode] = useState<"signup" | "login">("signup");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [handle, setHandle] = useState("");
  const [city, setCity] = useState("دمشق وريفها");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(["البرمجة والتطوير"]);
  const [errorMsg, setErrorMsg] = useState("");

  const skillOptions = [
    "البرمجة والتطوير",
    "الذكاء الاصطناعي",
    "تصميم UI/UX",
    "ريادة الأعمال",
    "التسويق والنمو",
    "إدارة المشاريع",
  ];

  const toggleSkill = (s: string) => {
    setSelectedSkills((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : prev.length < 3 ? [...prev, s] : prev
    );
  };

  const getAccounts = (): StoredAccount[] => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("wexk_sovereign_accounts") || "[]");
    } catch {
      return [];
    }
  };

  const handleQuickOAuth = (provider: "Google" | "GitHub" | "Apple") => {
    const cleanEmail = email.trim().toLowerCase() || `${provider.toLowerCase()}_builder@wexk.sy`;
    const isFounderAccount = FOUNDER_EMAILS.includes(cleanEmail);
    if (!fullName) setFullName(provider === "GitHub" ? "مطور سوري" : "مبادر WEXK");
    if (!handle) setHandle(`${provider.toLowerCase()}_${Math.floor(100 + Math.random() * 899)}`);
    if (!email) setEmail(cleanEmail);
    if (isFounderAccount) {
      onSuccess({
        userName: "مؤسس WEXK",
        userHandle: "@founder",
        city: "دمشق وريفها",
        selectedSkills: ["البرمجة والتطوير", "الذكاء الاصطناعي", "ريادة الأعمال"],
        primaryGoal: "بناء النظام التشغيلي للعمل الواقعي في سوريا",
        detectedLang: lang,
        isFounder: true,
        email: cleanEmail,
      });
      return;
    }
    setStep("onboarding");
  };

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();
    const isFounderAccount = FOUNDER_EMAILS.includes(cleanEmail);

    if (!cleanEmail || !password.trim()) {
      setErrorMsg(isAr ? "أدخل البريد الإلكتروني وكلمة المرور" : "Enter email and password");
      return;
    }

    const accounts = getAccounts();

    if (mode === "login") {
      const found = accounts.find((acc) => acc.email === cleanEmail && acc.password === password.trim());
      if (!found) {
        setErrorMsg(isAr ? "بيانات الدخول غير مطابقة — جرّب إنشاء حساب" : "Invalid credentials");
        return;
      }
      onSuccess({
        userName: found.userName,
        userHandle: found.userHandle,
        city: found.city,
        selectedSkills: found.skills,
        primaryGoal: "",
        detectedLang: lang,
        isFounder: found.isFounder || isFounderAccount,
        email: cleanEmail,
        isExpat: found.city.includes("مغترب"),
      });
      return;
    }

    setStep("onboarding");
  };

  const handleCompleteOnboarding = () => {
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase() || `builder_${Date.now()}@wexk.sy`;
    const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!fullName.trim() || cleanHandle.length < 3) {
      setErrorMsg(isAr ? "اكتب اسمك الكامل واسم مستخدم (3 أحرف على الأقل)" : "Enter full name and 3+ char handle");
      return;
    }

    const formattedHandle = `@${cleanHandle}`;
    const accounts = getAccounts();
    if (accounts.some((acc) => acc.userHandle.toLowerCase() === formattedHandle)) {
      setErrorMsg(isAr ? "اسم المستخدم محجوز — اختر اسماً آخر" : "Handle already taken");
      return;
    }

    const isFounderAccount = FOUNDER_EMAILS.includes(cleanEmail);
    const isExpat = city.includes("مغترب");

    const newAcc: StoredAccount = {
      userName: fullName.trim(),
      userHandle: formattedHandle,
      email: cleanEmail,
      password: password.trim() || "wexk2027",
      city,
      skills: selectedSkills,
      isFounder: isFounderAccount,
      isExpat,
    };

    try {
      localStorage.setItem("wexk_sovereign_accounts", JSON.stringify([...accounts, newAcc]));
    } catch {}

    onSuccess({
      userName: newAcc.userName,
      userHandle: newAcc.userHandle,
      city: newAcc.city,
      selectedSkills,
      primaryGoal: "",
      detectedLang: lang,
      isFounder: isFounderAccount,
      email: cleanEmail,
      isExpat,
    });
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="min-h-dvh flex flex-col justify-between px-5 py-4 max-w-md mx-auto app-shell">
      <InstallAppBanner lang={lang} />

      {/* الشريط العلوي المختصر */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0070F3]/15 border border-[#0070F3]/30 text-[11px] font-bold text-[#38BDF8]">
          <Sparkles className="w-3 h-3" />
          <span>{isAr ? "الوصول المبكر للنخبة • سوريا" : "Early Access • Syria"}</span>
        </div>

        <button
          type="button"
          onClick={() => setLang(isAr ? "en" : "ar")}
          className="px-3 py-1 rounded-full wexk-surface text-[11px] font-bold text-zinc-300"
        >
          {isAr ? "EN" : "عربي"}
        </button>
      </div>

      {step === "gate" ? (
        <div className="my-auto space-y-5">
          {/* الشعار والهوية بدون حواف */}
          <div className="text-center space-y-2.5">
            <div className="w-16 h-16 mx-auto rounded-[20px] overflow-hidden border border-white/15 shadow-[0_0_35px_rgba(0,112,243,0.3)] bg-[#06080D]">
              <img src="/icon-512.png" alt="WEXK" className="w-full h-full object-cover scale-[1.32]" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">WEXK</h1>
            <p className="text-xs wexk-muted">
              {isAr
                ? "النظام التشغيلي للعمل الواقعي وربط العقول السورية"
                : "Local Execution OS for Syrian Builders & Diaspora"}
            </p>
          </div>

          {/* أزرار الدخول السريع بضغطة واحدة */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickOAuth("Google")}
              className="h-11 rounded-2xl wexk-surface hover:border-white/25 flex items-center justify-center gap-2 text-xs font-bold transition"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" />
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
                <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z" />
                <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.1 7.4 24 12 24z" />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickOAuth("GitHub")}
              className="h-11 rounded-2xl wexk-surface hover:border-white/25 flex items-center justify-center gap-2 text-xs font-bold transition"
            >
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
              </svg>
              <span>GitHub</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickOAuth("Apple")}
              className="h-11 rounded-2xl wexk-surface hover:border-white/25 flex items-center justify-center gap-2 text-xs font-bold transition"
            >
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
              <span>Apple</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] wexk-muted">
            <div className="h-px flex-1 bg-white/10" />
            <span>{isAr ? "أو بالبريد الإلكتروني" : "or with email"}</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={handleGateSubmit} className="space-y-3">
            <div className="grid grid-cols-2 rounded-full wexk-surface p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => { setMode("signup"); setErrorMsg(""); }}
                className={`py-2 rounded-full transition ${mode === "signup" ? "btn-contrast" : "wexk-muted"}`}
              >
                {isAr ? "عضوية جديدة" : "New Builder"}
              </button>
              <button
                type="button"
                onClick={() => { setMode("login"); setErrorMsg(""); }}
                className={`py-2 rounded-full transition ${mode === "login" ? "btn-contrast" : "wexk-muted"}`}
              >
                {isAr ? "تسجيل الدخول" : "Log In"}
              </button>
            </div>

            <input
              dir="ltr"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isAr ? "البريد الإلكتروني" : "Email address"}
              className="w-full h-11 wexk-input rounded-2xl px-4 text-sm focus:outline-none focus:border-[#0070F3]"
            />
            <input
              dir="ltr"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isAr ? "كلمة المرور" : "Password"}
              className="w-full h-11 wexk-input rounded-2xl px-4 text-sm focus:outline-none focus:border-[#0070F3]"
            />

            {errorMsg && <div className="text-xs text-rose-400 text-center font-bold">{errorMsg}</div>}

            <button type="submit" className="w-full h-12 btn-primary text-sm">
              {mode === "signup" ? (isAr ? "متابعة إلى بطاقة الهوية" : "Continue to ID Card") : isAr ? "دخول الساحة" : "Enter Arena"}
            </button>
          </form>
        </div>
      ) : (
        <div className="my-auto space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-extrabold text-white">
              {isAr ? "بطاقة هويتك الواقعية" : "Your Real-World Identity"}
            </h2>
            <p className="text-xs wexk-muted">
              {isAr ? "إنسان واحد • هوية واحدة • صفر ضجيج" : "One Human • One Identity • Zero Noise"}
            </p>
          </div>

          <div className="space-y-2.5">
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={isAr ? "الاسم الحقيقي الكامل" : "Real Full Name"}
              className="w-full h-11 wexk-input rounded-2xl px-4 text-sm focus:outline-none focus:border-[#0070F3]"
            />

            <div className="relative flex items-center">
              <span className="absolute left-4 text-sm font-mono wexk-muted">@</span>
              <input
                dir="ltr"
                value={handle}
                onChange={(e) => setHandle(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))}
                placeholder="username"
                className="w-full h-11 wexk-input rounded-2xl pl-9 pr-4 text-sm font-mono focus:outline-none focus:border-[#0070F3]"
              />
            </div>

            <div className="relative flex items-center">
              <MapPin className="w-4 h-4 text-[#10B981] absolute right-4 pointer-events-none" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 wexk-input rounded-2xl pr-10 pl-4 text-sm bg-[#10141E] focus:outline-none focus:border-[#0070F3]"
              >
                {SYRIAN_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} className="bg-[#0B0F19] text-white">
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold wexk-muted">
              {isAr ? "اختر حتى 3 مهارات للتنفيذ أو التبادل:" : "Pick up to 3 skills:"}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {skillOptions.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition ${
                      active ? "bg-[#0070F3] text-white" : "wexk-surface text-zinc-300"
                    }`}
                  >
                    <span>{skill}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && <div className="text-xs text-rose-400 text-center font-bold">{errorMsg}</div>}

          <button type="button" onClick={handleCompleteOnboarding} className="w-full h-12 btn-contrast text-sm">
            {isAr ? "إصدار البطاقة والدخول للساحة" : "Issue Card & Enter"}
          </button>
        </div>
      )}

      <div className="flex items-center justify-center gap-1.5 text-[11px] wexk-muted">
        <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
        <span>WEXK Syria • Proof-of-Work Network</span>
      </div>
    </div>
  );
}
