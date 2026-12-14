"use client";

import { useSyncExternalStore } from "react";

/**
 * Personalised links: append ?to=Priya (or ?guest=Priya) to the invite URL
 * and the invite greets that guest by name.
 */
const noop = () => () => {};

function readGuest() {
  const params = new URLSearchParams(window.location.search);
  return (params.get("to") ?? params.get("guest") ?? "").trim().slice(0, 32);
}

export function useGuestName() {
  return useSyncExternalStore(noop, readGuest, () => "");
}
