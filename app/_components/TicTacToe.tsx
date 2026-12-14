"use client";

import { useEffect, useState } from "react";
import { buzz, playClap, playTick, playWin, tilli } from "../_lib/audio";
import { celebrate } from "../_lib/confetti";
import { GlitterBall, Sparkle, Star } from "./GoldArt";
import { type Cell, botMove, winner } from "../_lib/ttt-bot";
import { Drift, Float, Heading, Reveal } from "./ui";

export function TicTacToe() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [score, setScore] = useState({ P: 0, B: 0 });
  const result = winner(board);
  const botTurn = !result && board.filter(Boolean).length % 2 === 1;

  useEffect(() => {
    if (!botTurn) return;
    const id = window.setTimeout(() => {
      setBoard((b) => {
        if (winner(b)) return b;
        const next = [...b];
        next[botMove(b)] = "B";
        return next;
      });
      tilli(undefined, 0.8);
    }, 550);
    return () => window.clearTimeout(id);
  }, [botTurn]);

  const outcome = result?.who ?? null;
  useEffect(() => {
    if (!outcome) return;
    const id = window.setTimeout(() => {
      if (outcome === "P") {
        setScore((s) => ({ ...s, P: s.P + 1 }));
        playWin();
        buzz(60);
        celebrate();
      } else if (outcome === "B") {
        setScore((s) => ({ ...s, B: s.B + 1 }));
        playClap();
      }
    }, 120);
    return () => window.clearTimeout(id);
  }, [outcome]);

  const play = (i: number) => {
    if (board[i] || result || botTurn) return;
    playTick(900);
    buzz(10);
    const next = [...board];
    next[i] = "P";
    setBoard(next);
  };

  const status = result
    ? result.who === "P"
      ? "You win. Naach ke dikhaya!"
      : result.who === "B"
        ? "The disco ball wins this round"
        : "A draw. Settle it on the floor"
    : botTurn
      ? "Disco ball is thinking"
      : "Your move";

  return (
    <section id="ttt" className="relative px-8 pb-32 pt-8">
      <Float className="right-4 top-6" depth={0.9}>
        <Sparkle className="twinkle w-5" />
      </Float>
      <Float className="left-2 top-[300px]" depth={1.2} delay={-2}>
        <Star className="twinkle w-5" />
      </Float>

      <Reveal>
        <Heading kicker="A quick round" title={<>Stars vs<br />disco</>} align="left" />
        <Drift as="p" className="caps mt-5 text-[10px] text-white/50">
          You <Star filled className="inline w-3 align-[-1px]" /> {score.P} <span className="mx-2 text-white/20">/</span> {score.B}{" "}
          <GlitterBall string={0} className="inline w-3 align-[-1px]" /> Disco
        </Drift>
      </Reveal>

      <Reveal className="relative mx-auto mt-12 aspect-square w-full max-w-[280px]">
        <Drift strength={0.6} className="absolute inset-0">
        {/* hand-drawn grid */}
        <svg viewBox="0 0 300 300" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <g fill="none" stroke="url(#gold)" strokeWidth="3" strokeLinecap="round">
            <path d="M102 8 C98 90 104 200 99 292" />
            <path d="M199 6 C203 110 196 200 202 294" />
            <path d="M8 101 C100 97 200 104 292 99" />
            <path d="M6 200 C110 204 200 196 294 201" />
          </g>
        </svg>
        <div className="grid h-full w-full grid-cols-3 grid-rows-3">
          {board.map((cell, i) => {
            const hot = result?.line.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => play(i)}
                aria-label={`Square ${i + 1}${cell ? (cell === "P" ? ", your star" : ", disco ball") : ", empty"}`}
                className="grid place-items-center"
              >
                {cell ? (
                  <span className={`fade-in block w-[56%] transition ${hot ? "scale-110 drop-shadow-[0_0_12px_rgba(246,226,166,.8)]" : result ? "opacity-40" : ""}`}>
                    {cell === "P" ? <Star filled className="w-full" /> : <GlitterBall string={0} className="w-full" />}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        </Drift>
      </Reveal>

      <div className="mt-10 text-center" aria-live="polite">
        <Drift as="p" className="caps text-[10px] text-white/70">
          {status}
        </Drift>
        {result ? (
          <Drift as="span" className="mt-5">
            <button
              type="button"
              onClick={() => setBoard(Array(9).fill(null))}
              className="caps text-[10px] text-gold-soft underline decoration-gold/50 underline-offset-[6px]"
            >
              Play again
            </button>
          </Drift>
        ) : null}
      </div>
    </section>
  );
}
