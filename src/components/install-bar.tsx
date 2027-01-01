"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { usePreferences } from "@/components/providers";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "wexk-install-dismissed";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

function isIos() {
  const ua = navigator.userAgent;
  const classic = /iPad|iPhone|iPod/.test(ua);
  const ipadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return classic || ipadOs;
}

export function InstallBar({ hidden }: { hidden?: boolean }) {
  const { t } = usePreferences();
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosOpen, setIosOpen] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [installed, setInstalled] = useState(false);
  const [phone, setPhone] = useState(false);
  const [ios, setIos] = useState(false);
  const [fallback, setFallback] = useState(false);

  useLayoutEffect(() => {
    setMounted(true);
    setIos(isIos());
    setInstalled(isStandalone());
    setPhone(window.matchMedia("(max-width: 767px)").matches);
    const stored = localStorage.getItem(DISMISS_KEY);
    setDismissed(stored !== null && Number(stored) > Date.now());
  }, []);

  useEffect(() => {

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    const onResize = () => setPhone(window.matchMedia("(max-width: 767px)").matches);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (!iosOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIosOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [iosOpen]);

  if (!mounted || hidden || dismissed || installed) return null;

  const label = phone ? t.installPhone : t.installDesktop;

  async function install() {
    if (ios) {
      setIosOpen(true);
      return;
    }
    if (!promptEvent) {
      setFallback(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setPromptEvent(null);
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    setDismissed(true);
  }

  return (
    <>
      <motion.div
        initial={reduce ? false : { y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-3 z-30 lg:inset-x-auto lg:start-[292px] lg:max-w-md"
        style={{ bottom: phone ? "calc(7.4rem + env(safe-area-inset-bottom))" : "1.5rem" }}
      >
        <div className="flex items-center gap-3 rounded-full border border-line bg-card/95 py-2 ps-2 pe-2 shadow-[var(--shadow)] backdrop-blur-xl">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cobalt text-white shadow-[0_0_18px_rgba(37,99,235,0.55)]">
            <Download className="size-4" />
          </span>
          <p className="min-w-0 flex-1 text-[13px] font-medium leading-5 text-ink">{fallback ? t.installFallback : label}</p>
          <button
            type="button"
            onClick={install}
            className="shrink-0 rounded-full bg-cobalt px-3.5 py-2 text-xs font-semibold text-white outline-none transition-transform hover:brightness-110 focus-visible:ring-2 focus-visible:ring-cobalt/70 active:scale-[0.98]"
          >
            {ios ? t.installGuide : t.installCta}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t.close}
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted outline-none hover:bg-card-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt/70"
          >
            <X className="size-4" />
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {iosOpen ? (
          <motion.div className="fixed inset-0 z-50 grid place-items-end p-3 sm:place-items-center" role="presentation">
            <motion.button
              type="button"
              aria-label={t.close}
              className="absolute inset-0 bg-black/65"
              onClick={() => setIosOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              initial={reduce ? false : { y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? undefined : { y: 16, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-md rounded-[28px] border border-line bg-card p-5 shadow-[var(--shadow)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="ios-install-title" className="text-lg font-semibold tracking-tight">
                    {t.iosTitle}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{t.iosBody}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIosOpen(false)}
                  aria-label={t.close}
                  className="grid size-9 place-items-center rounded-full border border-line text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt/70"
                >
                  <X className="size-4" />
                </button>
              </div>

              <ol className="mt-5 grid gap-2.5">
                <Step n="1" icon={<Share className="size-4" />} text={t.iosStep1} />
                <Step n="2" icon={<SquarePlus className="size-4" />} text={t.iosStep2} />
                <Step n="3" icon={<Download className="size-4" />} text={t.iosStep3} />
              </ol>

              <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-bg">
                <div className="flex items-center gap-3 border-b border-line px-3 py-3 text-sm text-ink">
                  <Share className="size-4 text-cobalt" />
                  {t.iosShare}
                </div>
                <div className="flex items-center gap-3 bg-cobalt/10 px-3 py-3 text-sm font-medium text-ink">
                  <SquarePlus className="size-4 text-cobalt" />
                  {t.iosAdd}
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function Step({ n, icon, text }: { n: string; icon: React.ReactNode; text: string }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-card-2 px-3 py-2.5">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-cobalt text-xs font-semibold text-white">{n}</span>
      <span className="text-cobalt">{icon}</span>
      <span className="text-sm leading-5 text-ink">{text}</span>
    </li>
  );
}
