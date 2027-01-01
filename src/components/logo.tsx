import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  label: string;
  size?: number;
  wordmark?: boolean;
  tagline?: string;
};

export function Logo({ label, size = 40, wordmark = true, tagline }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={label}
      className="flex min-w-0 items-center gap-2.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-cobalt/70"
    >
      <span
        className="relative shrink-0 overflow-hidden rounded-[12px] bg-black shadow-[0_0_18px_rgba(37,99,235,0.28)]"
        style={{ width: size, height: size }}
      >
        <Image
          src="/logo.png"
          alt=""
          fill
          sizes={`${size}px`}
          priority
          className="scale-[1.72] object-cover"
        />
      </span>
      {wordmark ? (
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold tracking-[0.22em] text-ink">WEXK</span>
          {tagline ? <span className="mt-0.5 block truncate text-[11px] text-muted">{tagline}</span> : null}
        </span>
      ) : null}
    </Link>
  );
}
