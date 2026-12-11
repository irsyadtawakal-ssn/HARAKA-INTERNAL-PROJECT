"use client";

import { useEffect, useState } from "react";

const TZ = "Asia/Jakarta";

export function Clock({ className = "text-right" }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = now
    ? new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone: TZ }).format(now)
    : "--.--.--";
  const date = now
    ? new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(now)
    : " ";

  return (
    <div className={`leading-tight ${className}`} aria-live="off">
      <div className="font-display text-sm font-medium tabular-nums text-white">
        {time} <span className="text-sky-300/70">WIB</span>
      </div>
      <div className="text-xs text-slate-400 capitalize">{date}</div>
    </div>
  );
}
