"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type FlipTagProps = {
  className: string;
  style: CSSProperties;
  front: ReactNode;
  back: ReactNode;
};

// A name tag that turns over: photos on the front, names on the back. Each
// face ends in a full-width button that flips the tag, so the photos on the
// front can have their own tap (switching who's in front). The face that's
// turned away is inert, so it can't be focused or read out; focus moves to
// the button on the side now showing.
export default function FlipTag({ className, style, front, back }: FlipTagProps) {
  const [flipped, setFlipped] = useState(false);
  const photosButton = useRef<HTMLButtonElement>(null);
  const namesButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const flip = () => {
    moveFocus.current = true;
    setFlipped((f) => !f);
  };

  // After a flip, once the inert attributes have swapped, focus the button on
  // the side now showing (not on first render).
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (flipped ? photosButton : namesButton).current?.focus();
  }, [flipped]);

  return (
    <li
      className={`${className} leadership-flip${flipped ? " leadership-flip--flipped" : ""}`}
      style={style}
    >
      <div className="leadership-flip__inner">
        <div className="leadership-flip__face" inert={flipped}>
          {front}
          <button
            ref={namesButton}
            type="button"
            className="leadership-flip__toggle"
            onClick={flip}
          >
            <span aria-hidden="true">↻</span> See names
          </button>
        </div>
        <div className="leadership-flip__face leadership-flip__face--back" inert={!flipped}>
          {back}
          <button
            ref={photosButton}
            type="button"
            className="leadership-flip__toggle"
            onClick={flip}
          >
            <span aria-hidden="true">↻</span> See photos
          </button>
        </div>
      </div>
    </li>
  );
}
