import { useId } from "react";

export function LogoMark({ className = "size-9" }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1">
          <stop offset="0" stopColor="var(--teal)" />
          <stop offset="1" stopColor="var(--teal-deep)" />
        </linearGradient>
      </defs>
      <path
        d="M4 30 C10 6 18 6 24 22 C30 38 38 38 42 20 C46 4 54 4 60 14"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span
        className={`text-2xl font-black tracking-tight ${light ? "text-primary-foreground" : "text-foreground"}`}
      >
        مانیسا
      </span>
    </span>
  );
}
