"use client";

import { ArrowLeft, ArrowRight, Minus, Pencil, Plus, Ticket } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { buzz, playTick, playWhoosh } from "../_lib/audio";
import { burst } from "../_lib/confetti";
import { EVENT } from "../_lib/event-config";
import { PERSONAS, type Rsvp as RsvpData, newRsvpId, submitRsvp, useRsvpOpen, useSavedRsvp } from "../_lib/rsvp";
import { useGuestName } from "../_lib/store";
import { GlitterBall, Marigold, Sparkle, Star } from "./GoldArt";
import { PassModal } from "./PassModal";
import { Float, Heading, Reveal } from "./ui";

type Step = "name" | "attending" | "guests" | "floor" | "note";
type Draft = { name: string; attending: boolean | null; guests: number; floor: number; note: string };

const BLANK: Draft = { name: "", attending: null, guests: 1, floor: 2, note: "" };
const GOLDS = ["#f6e2a6", "#d9b25f", "#ffffff", "#d8d8e2"];

const pill =
  "caps inline-flex items-center gap-2 rounded-full border border-gold/70 px-6 py-3.5 text-[10px] text-gold-soft transition hover:bg-gold/10 active:scale-95 disabled:pointer-events-none disabled:opacity-30";
const quiet = "caps inline-flex items-center gap-2 text-[10px] text-white/50 transition hover:text-white";

/** Shared layout for every step: question on top, content centred, Back/Next pinned to the bottom. */
function Frame({ question, children, footer }: { question: React.ReactNode; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="flex h-[300px] flex-col">
      <div className="caps text-center text-[11px] leading-relaxed text-white/75">{question}</div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">{children}</div>
      <div className="flex h-12 items-center justify-between">{footer}</div>
    </div>
  );
}

function BackNext({ back, next }: { back: () => void; next: () => void }) {
  return (
    <>
      <button type="button" onClick={back} className={quiet}>
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>
      <button type="button" onClick={next} className={pill}>
        Next <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </>
  );
}

export function Rsvp() {
  const saved = useSavedRsvp();
  const open = useRsvpOpen();
  const guest = useGuestName();

  const [editing, setEditing] = useState(false);
  const [step, setStep] = useState<Step>("name");
  const [draft, setDraft] = useState<Draft | null>(null); // null until the guest touches the form
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [pass, setPass] = useState<{ r: RsvpData; fresh: boolean } | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);

  // before any typing, the name comes from the ?to= link
  const form: Draft = draft ?? { ...BLANK, name: guest };
  const set = (patch: Partial<Draft>) => setDraft({ ...form, ...patch });

  const path: Step[] = form.attending === false ? ["name", "attending", "note"] : ["name", "attending", "guests", "floor", "note"];
  const at = path.indexOf(step);
  const go = (s: Step) => {
    playTick(1400);
    setStep(s);
  };
  const next = () => go(path[Math.min(path.length - 1, at + 1)]);
  const back = () => go(path[Math.max(0, at - 1)]);

  const choose = (attending: boolean) => {
    set({ attending });
    buzz(attending ? 30 : 10);
    if (attending && yesRef.current) {
      const r = yesRef.current.getBoundingClientRect();
      burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 50, power: 8, colors: GOLDS });
    }
    window.setTimeout(() => go(attending ? "guests" : "note"), 450);
  };

  const startEdit = () => {
    if (saved) {
      const floor = Math.max(0, PERSONAS.findIndex((p) => p.title === saved.promise));
      setDraft({ name: saved.name, attending: saved.attending, guests: Math.max(1, saved.guests), floor, note: saved.note });
    }
    setStep("name");
    setError("");
    setEditing(true);
  };

  const send = async () => {
    if (sending || form.attending == null) return;
    setSending(true);
    setError("");
    const r: RsvpData = {
      id: saved?.id ?? newRsvpId(),
      name: form.name.trim(),
      attending: form.attending,
      guests: form.attending ? form.guests : 0,
      promise: form.attending ? PERSONAS[form.floor].title : "",
      note: form.note.trim(),
      submittedAt: new Date().toISOString(),
    };
    try {
      await submitRsvp(r, { invitedAs: guest, website: honeypot.current?.value ?? "" });
      setEditing(false);
      setDraft(null);
      setStep("name");
      if (r.attending) {
        playWhoosh();
        setPass({ r, fresh: true });
      } else {
        buzz(20);
      }
    } catch {
      setError("Couldn't send that. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const closePass = useCallback(() => setPass(null), []);
  const showForm = open && (!saved || editing);

  return (
    <section id="rsvp" className="relative px-8 pb-32 pt-8">
      <Float className="right-6 top-2" depth={1.1}>
        <Marigold className="spin-slow w-11" />
      </Float>
      <Float className="left-3 top-[260px]" depth={1.3} delay={-2}>
        <Sparkle className="twinkle w-4" />
      </Float>
      <Float className="right-4 bottom-24" depth={0.9} delay={-1}>
        <Star className="twinkle w-5" />
      </Float>

      <Reveal>
        <Heading kicker={open ? `Kindly reply by ${EVENT.rsvp.deadlineLabel}` : "RSVP"} title={<>Will you<br />be there?</>} />
      </Reveal>

      <Reveal className="mt-14">
        {showForm ? (
          <div className="relative">
            {/* progress: one bar per step, lit up to the current one */}
            <div className="mb-8 flex items-center justify-center gap-2" aria-hidden>
              {path.map((s, i) => (
                <span key={s} className={`h-1 rounded-full transition-all duration-500 ${i <= at ? "w-6 bg-gold" : "w-1.5 bg-white/20"}`} />
              ))}
            </div>

            {/* bots fill every field; people never see this one */}
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />

            {/* every step shares one frame, so nothing below jumps and the buttons stay put */}
            <div key={step} className="step-in">
              {step === "name" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (form.name.trim().length >= 2) next();
                  }}
                >
                  <Frame
                    question={<label htmlFor="rsvp-name">First, who&apos;s this?</label>}
                    footer={
                      <>
                        <span />
                        <button type="submit" className={pill} disabled={form.name.trim().length < 2}>
                          That&apos;s me <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </>
                    }
                  >
                    <input
                      id="rsvp-name"
                      value={form.name}
                      onChange={(e) => set({ name: e.target.value.slice(0, 40) })}
                      placeholder="Your name"
                      autoComplete="name"
                      enterKeyHint="next"
                      className="w-full border-b border-gold/50 bg-transparent pb-3 text-center font-sans text-[24px] font-medium tracking-wide text-white outline-none transition placeholder:font-normal placeholder:text-white/25 focus:border-gold"
                    />
                    <p className="mt-3 text-xs text-white/35">As you&apos;d like it on your pass</p>
                  </Frame>
                </form>
              ) : null}

              {step === "attending" ? (
                <Frame
                  question={`${form.name.trim()}, will you join us?`}
                  footer={
                    <>
                      <button type="button" onClick={back} className={quiet}>
                        <ArrowLeft className="h-3.5 w-3.5" /> Back
                      </button>
                      {form.attending != null ? (
                        <button type="button" onClick={next} className={pill}>
                          Next <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span />
                      )}
                    </>
                  }
                >
                  <div className="grid w-full grid-cols-2">
                    {([true, false] as const).map((yes) => {
                      const on = form.attending === yes;
                      return (
                        <button
                          key={String(yes)}
                          ref={yes ? yesRef : undefined}
                          type="button"
                          onClick={() => choose(yes)}
                          aria-pressed={on}
                          className="group flex flex-col items-center"
                        >
                          {/* same-size circle for both, so art and labels line up */}
                          <span
                            className={`grid h-[96px] w-[96px] place-items-center rounded-full border transition duration-300 group-active:scale-90 ${
                              on ? "border-gold bg-gold/10" : "border-gold/30 group-hover:border-gold/60"
                            }`}
                          >
                            {yes ? <GlitterBall string={0} className="w-[58px]" /> : <Star className={`w-[50px] transition ${on ? "" : "opacity-70"}`} />}
                          </span>
                          <span className={`mt-4 whitespace-nowrap font-sans text-[15px] font-semibold tracking-wide transition ${on || form.attending == null ? "text-white" : "text-white/45"}`}>
                            {yes ? "Count me in" : "Can't make it"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Frame>
              ) : null}

              {step === "guests" ? (
                <Frame question="How many of you are coming?" footer={<BackNext back={back} next={next} />}>
                  {/* a disco ball drops in for every guest */}
                  <div className="flex h-[64px] items-start justify-center gap-2" aria-hidden>
                    {Array.from({ length: form.guests }, (_, i) => (
                      <span key={i} className="ball-drop block">
                        <span className="swing block" style={{ animationDelay: `${-i * 0.7}s` }}>
                          <GlitterBall string={[18, 6, 24, 10, 20, 4][i % 6]} className="w-8" />
                        </span>
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-7">
                    <button
                      type="button"
                      onClick={() => {
                        set({ guests: Math.max(1, form.guests - 1) });
                        playTick(900);
                      }}
                      disabled={form.guests <= 1}
                      aria-label="One less"
                      className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-gold-soft transition active:scale-90 disabled:opacity-25"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-14 text-center font-display text-[56px] leading-none tabular-nums" aria-live="polite">
                      {form.guests}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        set({ guests: Math.min(EVENT.rsvp.maxGuests, form.guests + 1) });
                        playTick(1700);
                        buzz(8);
                      }}
                      disabled={form.guests >= EVENT.rsvp.maxGuests}
                      aria-label="One more"
                      className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-gold-soft transition active:scale-90 disabled:opacity-25"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-4 font-sans text-[15px] font-medium tracking-wide text-gold-soft">{form.guests === 1 ? "Just me" : `Me + ${form.guests - 1}`}</p>
                </Frame>
              ) : null}

              {step === "floor" ? (
                <Frame question="Your dance-floor promise" footer={<BackNext back={back} next={next} />}>
                  {/* the ball spins faster the bolder the promise */}
                  <GlitterBall string={0} className="spin-record w-14" style={{ animationDuration: `${[6, 4, 2.4, 1.4, 0.7][form.floor]}s` }} />
                  <div key={form.floor} className="fade-in mt-4 h-[64px]">
                    <p className="font-sans text-[19px] font-semibold tracking-wide text-white">{PERSONAS[form.floor].title}</p>
                    <p className="mt-1.5 text-[13px] leading-snug text-white/60">{PERSONAS[form.floor].line}</p>
                  </div>
                  <div className="mt-4 w-full">
                    <input
                      type="range"
                      min={0}
                      max={PERSONAS.length - 1}
                      step={1}
                      value={form.floor}
                      onChange={(e) => {
                        set({ floor: Number(e.target.value) });
                        playTick(900 + Number(e.target.value) * 300);
                        buzz(6);
                      }}
                      aria-label="Dance-floor promise"
                      aria-valuetext={`${PERSONAS[form.floor].title}: ${PERSONAS[form.floor].line}`}
                      className="floor-range"
                    />
                    <div className="caps flex justify-between text-[8px] text-white/35">
                      <span>Shy</span>
                      <span>Unstoppable</span>
                    </div>
                  </div>
                </Frame>
              ) : null}

              {step === "note" ? (
                <Frame
                  question={
                    <label htmlFor="rsvp-note">{form.attending ? `A note for ${EVENT.couple.groom} & ${EVENT.couple.bride}` : "Send them your wishes"}</label>
                  }
                  footer={
                    <>
                      <button type="button" onClick={back} className={quiet} disabled={sending}>
                        <ArrowLeft className="h-3.5 w-3.5" /> Back
                      </button>
                      <button type="button" onClick={send} className={pill} disabled={sending}>
                        {sending ? (
                          <>
                            <GlitterBall string={0} className="spin-record w-4" /> Sending
                          </>
                        ) : (
                          <>
                            Send RSVP <ArrowRight className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </>
                  }
                >
                  <div className="relative w-full">
                    <textarea
                      id="rsvp-note"
                      value={form.note}
                      onChange={(e) => set({ note: e.target.value.slice(0, 300) })}
                      rows={4}
                      placeholder="Optional"
                      className="block w-full resize-none rounded-2xl border border-gold/30 bg-white/[0.03] px-4 pb-7 pt-3.5 text-left text-[16px] leading-relaxed text-white outline-none transition placeholder:text-white/25 focus:border-gold/70"
                    />
                    <span className="caps pointer-events-none absolute bottom-2.5 right-4 text-[8px] text-white/30">{form.note.length}/300</span>
                  </div>
                  {error ? (
                    <p className="mt-3 text-center text-[13px] leading-snug text-[#ff9d9d]" role="alert">
                      {error}
                    </p>
                  ) : null}
                </Frame>
              ) : null}
            </div>

            {editing ? (
              <div className="mt-6 text-center">
                <button type="button" onClick={() => setEditing(false)} className={quiet}>
                  Cancel editing
                </button>
              </div>
            ) : null}
          </div>
        ) : saved ? (
          // already replied on this phone
          <div className="text-center">
            {saved.attending ? (
              <>
                <p className="caps text-[10px] text-gold">You&apos;re on the list</p>
                <p className="mt-3 font-script text-[48px] leading-tight text-white">{saved.name}</p>
                <p className="caps mt-2 text-[10px] text-white/60">
                  Admit {saved.guests} · {saved.promise}
                </p>
                <div className="mt-8 flex items-center justify-center gap-7">
                  <button type="button" onClick={() => setPass({ r: saved, fresh: false })} className={pill}>
                    <Ticket className="h-3.5 w-3.5" /> View pass
                  </button>
                  {open ? (
                    <button type="button" onClick={startEdit} className={quiet}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                  ) : null}
                </div>
              </>
            ) : (
              <>
                <p className="font-script text-[40px] leading-tight text-white">We&apos;ll miss you, {saved.name}</p>
                <p className="mx-auto mt-3 max-w-[260px] text-sm leading-relaxed text-white/55">Thank you for letting us know. We&apos;ll dance one for you.</p>
                {open ? (
                  <button type="button" onClick={startEdit} className={`${quiet} mt-8`}>
                    <Pencil className="h-3.5 w-3.5" /> Changed your mind?
                  </button>
                ) : null}
              </>
            )}
          </div>
        ) : (
          <p className="mx-auto max-w-[270px] text-center text-sm leading-relaxed text-white/55">
            RSVPs have closed. If you still need to reply, please message the family directly.
          </p>
        )}
      </Reveal>

      {pass ? <PassModal rsvp={pass.r} fresh={pass.fresh} onClose={closePass} /> : null}
    </section>
  );
}
