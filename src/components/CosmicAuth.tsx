"use client";

import React, { useState, useEffect } from "react";
import { ArrowRight, Check } from "lucide-react";
import { WexkWordmark } from "./WexkLogo3D";
import { Lang } from "../app/wexk-i18n";

export interface AuthUserData {
  userName: string;
  userHandle: string;
  city: string;
  selectedSkills: string[];
  primaryGoal: string;
  detectedLang?: Lang;
  isFounder?: boolean;
  email?: string;
}

interface CosmicAuthProps {
  lightMode: boolean;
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
}

const FOUNDER_EMAILS = ["shgrewaled@gamil.com", "shgrewaled@gmail.com"];

export function CosmicAuth({ lightMode, onSuccess }: CosmicAuthProps) {
  const [lang, setLang] = useState<Lang>("ar");
  const isAr = lang === "ar";

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      const sysLang = navigator.language.toLowerCase();
      setLang(sysLang.startsWith("ar") ? "ar" : "en");
    }
    if (typeof window !== "undefined" && !localStorage.getItem("wexk_clean_2027_done")) {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith("wexk_")) localStorage.removeItem(k);
      });
      localStorage.setItem("wexk_clean_2027_done", "true");
    }
  }, []);

  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [step, setStep] = useState<1 | 2>(1);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [handle, setHandle] = useState("");
  const [city, setCity] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const skillOptions = isAr
    ? ["البرمجة والتطوير", "الذكاء الاصطناعي", "تصميم المنتجات", "ريادة الأعمال", "إدارة المشاريع", "التسويق والنمو"]
    : ["Software Engineering", "Artificial Intelligence", "Product Design", "Entrepreneurship", "Product Management", "Growth & Marketing"];

  const toggleSkill = (s: string) => {
    setSelectedSkills((prev) => (prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]));
  };

  const getAccounts = (): StoredAccount[] => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("wexk_accounts_2027") || "[]");
    } catch {
      return [];
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();
    const isFounderAccount = FOUNDER_EMAILS.includes(cleanEmail);

    if (!cleanEmail || !password.trim()) {
      setErrorMsg(isAr ? "يرجى إدخال البريد الإلكتروني وكلمة المرور" : "Please enter email and password");
      return;
    }

    const accounts = getAccounts();

    if (mode === "login") {
      const found = accounts.find((acc) => acc.email === cleanEmail && acc.password === password.trim());
      if (!found) {
        setErrorMsg(isAr ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : "Invalid email or password");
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
      });
      return;
    }

    const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!fullName.trim() || cleanHandle.length < 3 || !city.trim()) {
      setErrorMsg(isAr ? "يرجى إكمال الاسم، اسم المستخدم، والمدينة" : "Please complete name, username, and city");
      return;
    }

    const formattedHandle = `@${cleanHandle}`;
    if (accounts.some((acc) => acc.userHandle.toLowerCase() === formattedHandle)) {
      setErrorMsg(isAr ? "اسم المستخدم محجوز مسبقاً — اختر اسماً فريداً" : "Username already taken — choose a unique handle");
      return;
    }

    setStep(2);
  };

  const handleCompleteSignup = () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanHandle = `@${handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, "")}`;
    const isFounderAccount = FOUNDER_EMAILS.includes(cleanEmail);
    const accounts = getAccounts();

    const newAcc: StoredAccount = {
      userName: fullName.trim(),
      userHandle: cleanHandle,
      email: cleanEmail,
      password: password.trim(),
      city: city.trim(),
      skills: selectedSkills,
      isFounder: isFounderAccount,
    };

    try {
      localStorage.setItem("wexk_accounts_2027", JSON.stringify([...accounts, newAcc]));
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
    });
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className={`min-h-screen flex flex-col justify-between p-6 max-w-md mx-auto app-shell ${lightMode ? "theme-light" : ""}`}>
      <div className="flex items-center justify-between pt-2">
        {step === 2 ? (
          <button onClick={() => setStep(1)} className="p-2 rounded-full wexk-surface">
            <ArrowRight strokeWidth={1.5} className="w-5 h-5" />
          </button>
        ) : (
          <div />
        )}
        <div className="inline-flex rounded-full wexk-surface p-1 text-xs">
          <button type="button" onClick={() => setLang("ar")} className={`px-3 py-1 rounded-full font-bold ${lang === "ar" ? "btn-primary" : "wexk-muted"}`}>العربية</button>
          <button type="button" onClick={() => setLang("en")} className={`px-3 py-1 rounded-full font-bold ${lang === "en" ? "btn-primary" : "wexk-muted"}`}>EN</button>
        </div>
      </div>

      {step === 1 ? (
        <form onSubmit={handleAuthSubmit} className="my-auto space-y-6">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <WexkWordmark lightMode={lightMode} />
            </div>
            <p className="text-xs wexk-muted">
              {isAr ? "تواصل واقعي • مجالس عمل • تركيز عميق" : "Real Connections • Work Majalis • Deep Focus"}
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-full wexk-surface p-1 text-xs font-bold">
            <button type="button" onClick={() => { setMode("signup"); setErrorMsg(""); }} className={`py-2.5 rounded-full transition ${mode === "signup" ? "btn-contrast" : "wexk-muted"}`}>
              {isAr ? "إنشاء حساب" : "Create Account"}
            </button>
            <button type="button" onClick={() => { setMode("login"); setErrorMsg(""); }} className={`py-2.5 rounded-full transition ${mode === "login" ? "btn-contrast" : "wexk-muted"}`}>
              {isAr ? "تسجيل الدخول" : "Log In"}
            </button>
          </div>

          <div className="space-y-3">
            {mode === "signup" && (
              <>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={isAr ? "الاسم الكامل" : "Full Name"} className="w-full h-12 wexk-surface rounded-full px-5 text-sm focus:outline-none focus:border-[#0070F3] select-text" />
                <div className="relative flex items-center">
                  <span className="absolute left-5 text-sm font-mono wexk-muted">@</span>
                  <input dir="ltr" value={handle} onChange={(e) => setHandle(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))} placeholder="username" className="w-full h-12 wexk-surface rounded-full pl-10 pr-5 text-sm font-mono focus:outline-none focus:border-[#0070F3] select-text" />
                </div>
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder={isAr ? "المدينة والبلد (مثال: دمشق، سوريا)" : "City & Country"} className="w-full h-12 wexk-surface rounded-full px-5 text-sm focus:outline-none focus:border-[#0070F3] select-text" />
              </>
            )}

            <input dir="ltr" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={isAr ? "البريد الإلكتروني" : "Email address"} className="w-full h-12 wexk-surface rounded-full px-5 text-sm focus:outline-none focus:border-[#0070F3] select-text" />
            <input dir="ltr" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isAr ? "كلمة المرور" : "Password"} className="w-full h-12 wexk-surface rounded-full px-5 text-sm focus:outline-none focus:border-[#0070F3] select-text" />
          </div>

          {errorMsg && <div className="text-xs text-rose-500 text-center font-bold">{errorMsg}</div>}

          <button type="submit" className="w-full h-13 btn-contrast text-sm">
            {mode === "signup" ? (isAr ? "متابعة" : "Continue") : isAr ? "دخول" : "Log In"}
          </button>
        </form>
      ) : (
        <div className="my-auto space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl font-bold">{isAr ? "اختر مهاراتك" : "Select your skills"}</h2>
            <p className="text-xs wexk-muted">{isAr ? "لربطك مع الشركاء المناسبين في مدينتك" : "To match you with local builders"}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {skillOptions.map((skill) => {
              const active = selectedSkills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between transition ${
                    active ? "btn-primary" : "wexk-surface"
                  }`}
                >
                  <span>{skill}</span>
                  {active && <Check strokeWidth={2.5} className="w-4 h-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          <button onClick={handleCompleteSignup} className="w-full h-13 btn-contrast text-sm">
            {isAr ? "ابدأ الآن" : "Start Now"}
          </button>
        </div>
      )}

      <div className="text-center text-[11px] wexk-muted pb-2">
        WEXK • Real Human Network
      </div>
    </div>
  );
}
