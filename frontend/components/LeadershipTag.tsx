import type { CSSProperties } from "react";

type LeadershipTagProps = {
  label: string;
  color: string;
  onColor?: string;
  people: { name: string; role?: string | null; imageUrl?: string | null }[];
  size?: "md" | "lg";
};

// A conference-style name tag, reusing the home page's .tag styles.
// The coloured strip shows the team or role; under it, the photos of the people
// who have one (overlapping printed snapshots, like the Gallery hero), then
// each name.
export default function LeadershipTag({
  label,
  color,
  onColor,
  people,
  size = "md",
}: LeadershipTagProps) {
  const style = { "--c": color, ...(onColor ? { "--on": onColor } : {}) } as CSSProperties;
  const withPhotos = people.filter((p) => p.imageUrl);

  return (
    <li className={`tag leadership-tag leadership-tag--${size}`} style={style}>
      <span className="tag__hello">{label}</span>
      {withPhotos.length > 0 && (
        <span className="leadership-tag__photos">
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
      )}
      {people.map((person) => (
        <span key={person.name} className="leadership-tag__person">
          <span className="tag__name">{person.name}</span>
          {person.role && <span className="tag__job">{person.role}</span>}
        </span>
      ))}
    </li>
  );
}
