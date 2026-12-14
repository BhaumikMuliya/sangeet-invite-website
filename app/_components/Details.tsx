"use client";

import { EVENT, coupleNames, mapsHref } from "../_lib/event-config";
import { Cassette, Note, Notes, Sparkle, Star, Vinyl } from "./GoldArt";
import { Drift, Float, Reveal } from "./ui";

const toCalStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function googleCalHref() {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${EVENT.title.join(" ")}: ${coupleNames}`,
    dates: `${toCalStamp(EVENT.startISO)}/${toCalStamp(EVENT.endISO)}`,
    location: `${EVENT.venue.name}, ${EVENT.venue.city}`,
    details: `Dress code: ${EVENT.dressCode.title}. ${EVENT.dressCode.detail}`,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

function downloadIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//sangeet-invite//EN",
    "BEGIN:VEVENT",
    `UID:${toCalStamp(EVENT.startISO)}-sangeet@invite`,
    `DTSTAMP:${toCalStamp(new Date().toISOString())}`,
    `DTSTART:${toCalStamp(EVENT.startISO)}`,
    `DTEND:${toCalStamp(EVENT.endISO)}`,
    `SUMMARY:${EVENT.title.join(" ")}: ${coupleNames}`,
    `LOCATION:${EVENT.venue.name}\\, ${EVENT.venue.city}`,
    `DESCRIPTION:Dress code: ${EVENT.dressCode.title}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "sangeet.ics";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const link = "caps text-[10px] text-gold-soft underline decoration-gold/50 underline-offset-[6px] transition hover:text-white";

export function Details() {
  return (
    <section id="details" className="relative overflow-hidden px-8 pb-32 pt-10">
      {/* vinyl half off the left edge (soft focus) … */}
      <Float className="-left-24 top-8" depth={0.5}>
        <Vinyl className="spin-slow w-64" />
      </Float>
      {/* … and its curved caption, kept sharp, moving with it */}
      <Float className="-left-24 top-8" depth={0.5} sharp>
        <svg viewBox="-20 -20 240 240" className="-m-[25.6px] w-[307px] max-w-none">
          <path id="vinyl-arc" d="M136.9 -1.5 A108 108 0 0 1 154 193.5" fill="none" />
          <text fontSize="8.5" fill="#f5f3ee" letterSpacing="3" style={{ fontFamily: "var(--font-montserrat)", fontWeight: 500 }}>
            <textPath href="#vinyl-arc" startOffset="12%">
              ON THE DANCE FLOOR
            </textPath>
          </text>
        </svg>
      </Float>

      <Float className="right-8 top-24" depth={1.4} rotate={14} delay={-2}>
        <Notes className="w-12" />
      </Float>
      <Float className="right-24 top-48" depth={0.8} delay={-1}>
        <Star className="twinkle w-6" />
      </Float>
      <Float className="right-12 top-[330px]" depth={1.2} rotate={-10} delay={-4}>
        <Note className="w-6" />
      </Float>
      <Float className="left-10 top-[540px]" depth={0.9} delay={-3}>
        <Star filled className="twinkle w-4" />
      </Float>
      <Float className="-right-16 bottom-6" depth={0.7} rotate={-22} delay={-5}>
        <Cassette className="w-60" />
      </Float>
      <Float className="left-10 bottom-24" depth={1.3}>
        <Sparkle className="twinkle w-5" />
      </Float>

      <div className="relative pt-[290px]">
        <Reveal className="text-left">
          <Drift as="p" className="caps text-[10px] text-gold">
            When
          </Drift>
          <Drift as="p" strength={1.3} className="mt-3 font-display text-[34px] uppercase leading-none tracking-wide">
            {EVENT.dayLabel}
          </Drift>
          <Drift as="p" className="caps mt-3 text-[11px] text-white/80">
            {EVENT.dateLabel}
          </Drift>
          <Drift as="p" className="caps mt-1 text-[11px] text-white/80">
            {EVENT.timeLabel}
          </Drift>
          <div className="mt-5 flex gap-5">
            <Drift as="span">
              <a href={googleCalHref()} target="_blank" rel="noopener noreferrer" className={link}>
                Google Cal
              </a>
            </Drift>
            <Drift as="span">
              <button type="button" onClick={downloadIcs} className={link}>
                Apple Cal
              </button>
            </Drift>
          </div>
        </Reveal>

        <Reveal className="mt-28 text-right">
          <Drift as="p" className="caps text-[10px] text-gold">
            Where
          </Drift>
          <Drift as="p" strength={1.3} className="ml-auto mt-3 max-w-[300px] font-display text-[34px] uppercase leading-[1.05] tracking-wide">
            {EVENT.venue.name}
          </Drift>
          <Drift as="p" className="caps mt-3 text-[11px] text-white/80">
            {EVENT.venue.city}
          </Drift>
          {/* 🗺️ link target: EVENT.venue.mapsUrl in app/_lib/event-config.ts */}
          <Drift as="span" className="mt-5">
            <a href={mapsHref()} target="_blank" rel="noopener noreferrer" className={link}>
              Open in maps
            </a>
          </Drift>
        </Reveal>

        <Reveal className="mt-28 max-w-[280px] text-left">
          <Drift as="p" className="caps text-[10px] text-gold">
            Dress code
          </Drift>
          <Drift as="p" strength={1.4} className="mt-2 font-script text-[50px] leading-tight text-white">
            {EVENT.dressCode.title}
          </Drift>
          <Drift as="p" className="mt-2 text-[15px] leading-relaxed text-white/65">
            {EVENT.dressCode.detail}
          </Drift>
        </Reveal>
      </div>
    </section>
  );
}
