"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PenLine, Timer, X } from "lucide-react";
import { usePreferences, type DraftKind } from "@/components/providers";

export function CreateSheet({
  open,
  initialKind,
  onClose,
}: {
  open: boolean;
  initialKind?: DraftKind | null;
  onClose: () => void;
}) {
  const { t, addDraft } = usePreferences();
  const reduce = useReducedMotion();
  const titleId = useId();
  const [kind, setKind] = useState<DraftKind | null>(initialKind ?? null);
  const [text, setText] = useState("");

  useEffect(() => {
    if (!open) return;
    setKind(initialKind ?? null);
    setText("");
  }, [initialKind, open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, open]);

  function publish() {
    if (!kind || !text.trim()) return;
    addDraft(kind, text);
    onClose();
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div className="fixed inset-0 z-50" role="presentation">
          <motion.button
            type="button"
            aria-label={t.close}
            className="absolute inset-0 bg-black/65"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduce ? false : { y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? undefined : { y: 18, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-lg rounded-t-[28px] border border-line bg-card p-5 shadow-[var(--shadow)] sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-[28px]"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id={titleId} className="text-lg font-semibold tracking-tight">
                  {kind ? (kind === "post" ? t.newPost : t.newStory) : t.chooseTitle}
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {kind ? (kind === "post" ? t.postHint : t.storyHint) : t.chooseBody}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.close}
                className="grid size-9 place-items-center rounded-full border border-line text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt/70"
              >
                <X className="size-4" />
              </button>
            </div>

            {kind ? (
              <form
                className="mt-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  publish();
                }}
              >
                <textarea
                  autoFocus
                  value={text}
                  maxLength={kind === "story" ? 140 : 500}
                  onChange={(event) => setText(event.target.value)}
                  placeholder={kind === "post" ? t.postPlaceholder : t.storyPlaceholder}
                  className="h-32 w-full resize-none rounded-2xl border border-line bg-bg px-4 py-3 text-sm leading-6 text-ink outline-none placeholder:text-faint focus:border-cobalt/60 focus:ring-2 focus:ring-cobalt/30"
                />
                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setKind(null)}
                    className="rounded-full px-3 py-2 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-cobalt/70"
                  >
                    {t.back}
                  </button>
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="rounded-full bg-cobalt px-5 py-2.5 text-sm font-semibold text-white outline-none shadow-[0_0_22px_rgba(37,99,235,0.45)] transition-transform hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {t.publish}
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-5 grid gap-3">
                <Choice icon={<PenLine className="size-5" />} title={t.newPost} body={t.postHint} onClick={() => setKind("post")} />
                <Choice icon={<Timer className="size-5" />} title={t.newStory} body={t.storyHint} onClick={() => setKind("story")} />
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Choice({
  icon,
  title,
  body,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-2xl border border-line bg-card-2 px-3.5 py-3 text-start outline-none transition-colors hover:border-cobalt/40 hover:bg-cobalt/10 focus-visible:ring-2 focus-visible:ring-cobalt/70"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-cobalt text-white shadow-[0_0_18px_rgba(37,99,235,0.4)]">
        {icon}
      </span>
      <span>
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-muted">{body}</span>
      </span>
    </button>
  );
}
