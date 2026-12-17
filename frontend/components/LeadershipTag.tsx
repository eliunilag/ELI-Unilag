import type { CSSProperties } from "react";
import FlipTag from "./FlipTag";
import PhotoDeck from "./PhotoDeck";

type LeadershipTagProps = {
  label: string;
  color: string;
  onColor?: string;
  people: { name: string; role?: string | null; imageUrl?: string | null }[];
  size?: "md" | "lg";
};

// A conference-style name tag, reusing the home page's .tag styles.
// The coloured strip shows the team or role, then each name. When anyone on
// the tag has a photo, the tag becomes a flip card: a stack of big rounded
// photos on the front (tap to switch who's in front), the names on the back.
export default function LeadershipTag({
  label,
  color,
  onColor,
  people,
  size = "md",
}: LeadershipTagProps) {
  const style = { "--c": color, ...(onColor ? { "--on": onColor } : {}) } as CSSProperties;
  const withPhotos = people.flatMap((p) => (p.imageUrl ? [{ ...p, imageUrl: p.imageUrl }] : []));

  const names = people.map((person) => (
    <span key={person.name} className="leadership-tag__person">
      <span className="tag__name">{person.name}</span>
      {person.role && <span className="tag__job">{person.role}</span>}
    </span>
  ));

  if (withPhotos.length === 0) {
    return (
      <li className={`tag leadership-tag leadership-tag--${size}`} style={style}>
        <span className="tag__hello">{label}</span>
        {names}
      </li>
    );
  }

  return (
    <FlipTag
      className={`leadership-tag leadership-tag--${size}`}
      style={style}
      front={
        <>
          <span className="tag__hello">{label}</span>
          <PhotoDeck people={withPhotos} />
        </>
      }
      back={
        <>
          <span className="tag__hello">{label}</span>
          {names}
        </>
      }
    />
  );
}
