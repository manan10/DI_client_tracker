import React, { useState, useEffect, useRef } from "react";

const SCRAMBLE_SETS = {
  en: "abcdefghijkmnpqrstuvwxyz",
  hi: "कखगघचजतदनपमयरलवसह",
  gu: "કખગઘચજતદનપમયરલવસહ"
};

const ScrambleText = ({ text, lang = "en", duration = 600 }) => {
  const [display, setDisplay] = useState(text);
  const [scrambling, setScrambling] = useState(false);
  const prevTextRef = useRef(text);
  const rafRef = useRef(null);

  useEffect(() => {
    if (prevTextRef.current === text) return;
    prevTextRef.current = text;

    const glyphs = SCRAMBLE_SETS[lang] || SCRAMBLE_SETS.en;
    const start = performance.now();
    let lastStep = 0;
    setScrambling(true);

    const tick = (now) => {
      const raw = Math.min(1, (now - start) / duration);
      // Gentle progression so the left-to-right settle is clearly visible over 600ms
      const progress = Math.pow(raw, 1.15);

      if (now - lastStep >= 36 || raw >= 1) {
        lastStep = now;
        const settled = Math.floor(progress * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (i < settled || /[\s•,.\-—()0-9]/.test(ch)) {
            out += ch;
          } else {
            const g = glyphs[Math.floor(Math.random() * glyphs.length)];
            out += lang === "en" && ch === ch.toUpperCase() ? g.toUpperCase() : g;
          }
        }
        setDisplay(out);
      }

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
        setScrambling(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [text, lang, duration]);

  return (
    <span
      className={`transition-[opacity,filter] duration-250 ease-out ${
        scrambling ? "opacity-85 blur-[0.35px]" : "opacity-100 blur-0"
      }`}
    >
      {display}
    </span>
  );
};

export default ScrambleText;
