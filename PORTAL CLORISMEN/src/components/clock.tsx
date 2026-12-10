"use client";

import { useEffect, useState } from "react";

const TZ = "Asia/Jakarta";

function greetingFor(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

function jakartaHour(d: Date) {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: TZ }).format(d));
}

/** Sapaan sesuai jam WIB. Kosong saat render server supaya tidak mismatch. */
export function Greeting() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setText(greetingFor(jakartaHour(new Date())));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return <span className="transition-opacity duration-500" style={{ opacity: text ? 1 : 0 }}>{text ?? "Selamat datang"}</span>;
}

export function Clock() {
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
    <div className="text-right leading-tight" aria-live="off">
      <div className="font-display text-sm font-medium tabular-nums text-white">
        {time} <span className="text-sky-300/70">WIB</span>
      </div>
      <div className="text-xs text-slate-400 capitalize">{date}</div>
    </div>
  );
}
