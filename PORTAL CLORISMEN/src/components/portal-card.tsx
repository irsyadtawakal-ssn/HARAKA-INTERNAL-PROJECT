"use client";

import { useEffect, useRef } from "react";

type Props = {
  href: string;
  shortcut: string;
  className?: string;
  style?: React.CSSProperties;
  label: string;
  children: React.ReactNode;
};

/** Kartu link dengan spotlight yang mengikuti kursor dan pintasan keyboard. */
export function PortalCard({ href, shortcut, className = "", style, label, children }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== shortcut || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      ref.current?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  // .reveal ada di pembungkus: animasi masuk memakai transform, jadi jangan bentrok dengan hover kartu.
  return (
    <div className={`reveal ${className}`} style={style}>
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label} (pintasan tombol ${shortcut}, terbuka di tab baru)`}
        onPointerMove={onMove}
        className="card group flex h-full flex-col overflow-hidden"
      >
        <span className="card-ring" aria-hidden />
        {children}
      </a>
    </div>
  );
}
