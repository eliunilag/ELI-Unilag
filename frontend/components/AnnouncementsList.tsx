import Button from "./Button";
import { formatInstantDate } from "@/lib/admin/resources";
import type { Announcement } from "@/types/content";

export default function AnnouncementsList({ items }: { items: Announcement[] }) {
  if (items.length === 0) {
    return (
      <div className="listing-empty">
        <p>No updates yet. Follow @eliunilag for the latest news in the meantime.</p>
      </div>
    );
  }

  return (
    <ul className="listing">
      {items.map((a) => (
        <li key={a.id} className="listing-card">
          {a.publishedAt && (
            <p className="listing-card__tag">
              <time dateTime={a.publishedAt}>{formatInstantDate(a.publishedAt)}</time>
            </p>
          )}
          <h2 className="listing-card__title">{a.title}</h2>
          <p className="listing-card__body">{a.body}</p>
          {a.linkUrl && (
            <Button
              variant="paper"
              size="sm"
              href={a.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {a.linkLabel || "Read more"}
              <span className="sr-only"> (opens in a new tab)</span>
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
