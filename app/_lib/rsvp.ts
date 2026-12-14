"use client";

import { useSyncExternalStore } from "react";
import { EVENT } from "./event-config";

/**
 * Dance-floor personas for the RSVP slider, shy → unstoppable.
 * `title` is saved to the Sheet and printed on the pass; `line` explains it in the form.
 */
export const PERSONAS = [
  { title: "The Wallflower", line: "Just vibing in the corner" },
  { title: "The Two-Stepper", line: "Keeping it safe and rhythmic" },
  { title: "The Hype Person", line: "Cheering everyone else on" },
  { title: "The Main Character", line: "Solo dance breaks guaranteed" },
  { title: "The Final Boss", line: "Last one standing when the lights come on" },
] as const;

export type Rsvp = {
  id: string; // random, lets a guest edit their own row in the Sheet
  name: string;
  attending: boolean;
  guests: number; // including the guest themself; 0 when not attending
  promise: string;
  note: string;
  submittedAt: string;
};

/* ── remembered on this device, so returning guests see their pass ── */

const KEY = "sangeet-rsvp";
const listeners = new Set<() => void>();
let cacheRaw: string | null = null;
let cacheVal: Rsvp | null = null;

function read(): Rsvp | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return null; // private mode / storage blocked
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      cacheVal = raw ? (JSON.parse(raw) as Rsvp) : null;
    } catch {
      cacheVal = null;
    }
  }
  return cacheVal;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

export function useSavedRsvp() {
  return useSyncExternalStore(subscribe, read, () => null);
}

function remember(r: Rsvp) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* still fine: the Sheet has it */
  }
  listeners.forEach((fn) => fn());
}

/** Is the RSVP still open? (false after EVENT.rsvp.deadlineISO) */
export function useRsvpOpen() {
  return useSyncExternalStore(
    () => () => {},
    () => Date.now() < new Date(EVENT.rsvp.deadlineISO).getTime(),
    () => true,
  );
}

export function newRsvpId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Short, friendly pass number derived from the RSVP id, e.g. "MS-7F3K". */
export function passNumber(id: string) {
  const initials = (EVENT.couple.groom[0] + EVENT.couple.bride[0]).toUpperCase();
  return `${initials}-${id.replace(/[^a-z0-9]/gi, "").slice(-4).toUpperCase()}`;
}

/**
 * Send the RSVP to the Google Apps Script web app, then remember it locally.
 * Sent as text/plain so the browser makes a "simple" request (no CORS
 * preflight, which Apps Script can't answer).
 */
export async function submitRsvp(r: Rsvp, extra: { invitedAs: string; website: string }) {
  const endpoint = EVENT.rsvp.endpoint;
  if (!endpoint) {
    // demo mode: behave like a real submission
    await new Promise((res) => setTimeout(res, 900));
    console.info("[RSVP demo mode] Set EVENT.rsvp.endpoint to save to Google Sheets.", r);
  } else {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...r, ...extra }),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    if (!res.ok || !data?.ok) throw new Error("RSVP not saved");
  }
  remember(r);
}
