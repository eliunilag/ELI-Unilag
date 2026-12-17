"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

type FlipTagProps = {
  className: string;
  style: CSSProperties;
  front: ReactNode;
  back: ReactNode;
};

// A name tag that flips over when tapped, clicked or activated with the
// keyboard: photos on the front, names on the back. The whole card is one
// button, so it's a large tap target on phones. Only the face showing is
// exposed to screen readers.
export default function FlipTag({ className, style, front, back }: FlipTagProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <li
      className={`${className} leadership-flip${flipped ? " leadership-flip--flipped" : ""}`}
      style={style}
    >
      <button
        type="button"
        className="leadership-flip__inner"
        aria-pressed={flipped}
        onClick={() => setFlipped((f) => !f)}
      >
        <span className="leadership-flip__face" aria-hidden={flipped}>
          {front}
        </span>
        <span className="leadership-flip__face leadership-flip__face--back" aria-hidden={!flipped}>
          {back}
        </span>
      </button>
    </li>
  );
}
