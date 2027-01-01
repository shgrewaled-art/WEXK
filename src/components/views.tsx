"use client";

import { useEffect } from "react";
import { FlaskConical, MessagesSquare, Plus, Sparkles, UserRound } from "lucide-react";
import { useCreate } from "@/components/app-shell";
import { PreferenceControls } from "@/components/preference-controls";
import { usePreferences } from "@/components/providers";

export function PlazaView() {
  const { t, drafts } = usePreferences();
  const openCreate = useCreate();
  usePageTitle(t.plaza);

  const stories = drafts.filter((draft) => draft.kind === "story");
  const posts = drafts.filter((draft) => draft.kind === "post");

  return (
    <section className="grid gap-6">
      <PageIntro eyebrow={t.brand} title={t.plaza} body={t.plazaLead} />
      <div className="flex gap-3 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => openCreate("story")}
          className="flex w-[72px] shrink-0 flex-col items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-cobalt/70"
        >
          <span className="grid size-16 place-items-center rounded-full border border-dashed border-cobalt/50 bg-card text-cobalt">
            <Plus className="size-5" />
          </span>
          <span className="text-[11px] font-medium text-muted">{t.yourStory}</span>
        </button>
        {stories.map((story) => (
          <article key={story.id} className="flex w-[72px] shrink-0 flex-col items-center gap-2">
            <span className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-cobalt to-[#7C3AED] p-[2px] shadow-[0_0_18px_rgba(37,99,235,0.45)]">
              <span className="grid size-full place-items-center rounded-full bg-bg px-1 text-center text-[10px] leading-4 text-ink">
                {story.text.slice(0, 18)}
              </span>
            </span>
            <span className="text-[11px] font-medium text-cobalt">{t.storyLive}</span>
          </article>
        ))}
      </div>

      {posts.length === 0 ? (
        <EmptyCard icon={<Sparkles className="size-5" />} text={t.plazaEmpty} action={t.newPost} onAction={() => openCreate("post")} />
      ) : (
        <div className="grid gap-3">
          {posts.map((post) => (
            <article key={post.id} className="rounded-[24px] border border-line bg-card px-5 py-5 shadow-[var(--shadow)]">
              <div className="flex items-center gap-2 text-xs font-medium text-cobalt">
                <Sparkles className="size-3.5" />
                {t.newPost}
              </div>
              <p className="mt-3 text-[15px] leading-7 text-ink">{post.text}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function RoomsView() {
  const { t } = usePreferences();
  usePageTitle(t.rooms);
  return (
    <section className="grid gap-6">
      <PageIntro eyebrow={t.brand} title={t.rooms} body={t.roomsLead} />
      <EmptyCard icon={<MessagesSquare className="size-5" />} text={t.roomsEmpty} />
    </section>
  );
}

export function AcademyView() {
  const { t } = usePreferences();
  usePageTitle(t.academy);
  return (
    <section className="grid gap-6">
      <PageIntro eyebrow={t.brand} title={t.academy} body={t.academyLead} />
      <EmptyCard icon={<FlaskConical className="size-5" />} text={t.academyEmpty} />
    </section>
  );
}

export function ProfileView() {
  const { t } = usePreferences();
  usePageTitle(t.profile);
  return (
    <section className="grid gap-6">
      <PageIntro eyebrow={t.brand} title={t.profile} body={t.profileLead} />
      <article className="rounded-[24px] border border-line bg-card p-5 shadow-[var(--shadow)]">
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-full border border-line bg-card-2 text-cobalt">
            <UserRound className="size-6" />
          </span>
          <div>
            <h2 className="text-base font-semibold">{t.guest}</h2>
            <p className="mt-1 max-w-md text-sm leading-6 text-muted">{t.guestBody}</p>
          </div>
        </div>
        <div className="mt-5 border-t border-line pt-5">
          <PreferenceControls />
        </div>
      </article>
    </section>
  );
}

function PageIntro({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <header>
      <p className="text-[11px] font-semibold tracking-[0.2em] text-cobalt">{eyebrow}</p>
      <h1 className="mt-2 text-[2rem] font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-7 text-muted">{body}</p>
    </header>
  );
}

function EmptyCard({
  icon,
  text,
  action,
  onAction,
}: {
  icon: React.ReactNode;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-[24px] border border-line bg-card px-5 py-8 text-center shadow-[var(--shadow)]">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-cobalt/15 text-cobalt">{icon}</span>
      <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-muted">{text}</p>
      {action && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-full bg-cobalt px-4 py-2 text-sm font-semibold text-white outline-none shadow-[0_0_18px_rgba(37,99,235,0.4)] focus-visible:ring-2 focus-visible:ring-white/70"
        >
          {action}
        </button>
      ) : null}
    </div>
  );
}

function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · WEXK`;
  }, [title]);
}
