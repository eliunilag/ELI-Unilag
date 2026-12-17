import type { CSSProperties } from "react";
import FlipTag from "./FlipTag";

type LeadershipTagProps = {
  label: string;
  color: string;
  onColor?: string;
  people: { name: string; role?: string | null; imageUrl?: string | null }[];
  size?: "md" | "lg";
};

// A conference-style name tag, reusing the home page's .tag styles.
// The coloured strip shows the team or role, then each name. When anyone on
// the tag has a photo, the tag becomes a flip card: big overlapping printed
// snapshots (like the Gallery hero) on the front, the names on the back.
export default function LeadershipTag({
  label,
  color,
  onColor,
  people,
  size = "md",
}: LeadershipTagProps) {
  const style = { "--c": color, ...(onColor ? { "--on": onColor } : {}) } as CSSProperties;
  const withPhotos = people.filter((p) => p.imageUrl);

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
          <span
            className="leadership-tag__photos"
            style={{ "--n": withPhotos.length } as CSSProperties}
          >
            {withPhotos.map((person) => (
              <img
                key={person.name}
                className="leadership-tag__photo"
                src={person.imageUrl!}
                alt={person.name}
                loading="lazy"
              />
            ))}
          </span>
          <span className="leadership-flip__hint">
            <span aria-hidden="true">↻</span> Tap to see names
          </span>
        </>
      }
      back={
        <>
          <span className="tag__hello">{label}</span>
          {names}
          <span className="leadership-flip__hint">
            <span aria-hidden="true">↻</span> Tap to see photos
          </span>
        </>
      }
    />
  );
}
