"use client";

import { useState, type CSSProperties } from "react";

type DeckPerson = { name: string; role?: string | null; imageUrl: string };

type PhotoDeckProps = {
  people: DeckPerson[];
};

// The photos on a team tag, stacked like a small deck of cards: one big photo
// in front with the others peeking out behind it. Tapping the stack brings the
// next person to the front (lead → deputy → lead …), and the caption names
// whoever is in front.
export default function PhotoDeck({ people }: PhotoDeckProps) {
  const [front, setFront] = useState(0);
  const count = people.length;
  const current = people[front];
  const next = people[(front + 1) % count];

  const photos = people.map((person, index) => (
    <img
      key={person.name}
      className="photo-deck__photo"
      style={{ "--p": (index - front + count) % count } as CSSProperties}
      src={person.imageUrl}
      alt={person.name}
      loading="lazy"
    />
  ));

  return (
    <span className="photo-deck" style={{ "--n": count } as CSSProperties}>
      {count > 1 ? (
        <button
          type="button"
          className="photo-deck__stack"
          onClick={() => setFront((f) => (f + 1) % count)}
          aria-label={`Show ${next.name}'s photo in front`}
        >
          {photos}
        </button>
      ) : (
        <span className="photo-deck__stack">{photos}</span>
      )}

      <span className="photo-deck__caption" aria-live="polite">
        <span className="photo-deck__name">{current.name}</span>
        {current.role && <span className="photo-deck__role">{current.role}</span>}
      </span>
      {count > 1 && (
        <span className="photo-deck__count">
          {front + 1} of {count} · tap the photo to switch
        </span>
      )}
    </span>
  );
}
