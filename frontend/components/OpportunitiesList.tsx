import Button from "./Button";
import { formatDateKey } from "@/lib/admin/resources";
import type { Opportunity } from "@/types/content";

const TYPE_LABEL: Record<Opportunity["type"], string> = {
  internship: "Internship",
  scholarship: "Scholarship",
  job: "Job",
  competition: "Competition",
  programme: "Programme",
  other: "Opportunity",
};

export default function OpportunitiesList({ items }: { items: Opportunity[] }) {
  if (items.length === 0) {
    return (
      <div className="listing-empty">
        <p>
          No open opportunities right now. Check back soon, or join the community to hear first.
        </p>
        <Button variant="pink" href="/#join">
          Join the community
        </Button>
      </div>
    );
  }

  return (
    <ul className="listing">
      {items.map((o) => (
        <li key={o.id} className="listing-card">
          <p className="listing-card__tag">{TYPE_LABEL[o.type] ?? "Opportunity"}</p>
          <h2 className="listing-card__title">{o.title}</h2>
          <p className="listing-card__meta">
            {[
              o.organization,
              o.location,
              o.deadline ? `Apply by ${formatDateKey(o.deadline)}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="listing-card__body">{o.description}</p>
          <Button
            variant="pink"
            size="sm"
            href={o.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Apply<span className="sr-only"> for {o.title} (opens in a new tab)</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}
