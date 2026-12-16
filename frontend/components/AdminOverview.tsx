"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Button from "./Button";
import { adminContent, type AdminResourceName } from "@/api/client";
import { ADMIN_RESOURCES } from "@/lib/admin/resources";

const ORDER: AdminResourceName[] = ["events", "opportunities", "announcements", "gallery"];

type Counts = Record<AdminResourceName, { drafts: number; live: number } | null>;

async function fetchCounts(): Promise<Counts | null> {
  const results = await Promise.allSettled(ORDER.map((r) => adminContent.list(r)));
  if (results.every((r) => r.status === "rejected")) return null;
  const next = {} as Counts;
  ORDER.forEach((name, i) => {
    const result = results[i];
    const items =
      result.status === "fulfilled" ? (result.value.items as { status: string }[]) : null;
    next[name] = items
      ? {
          drafts: items.filter((x) => x.status === "draft").length,
          live: items.filter((x) => x.status === "published").length,
        }
      : null;
  });
  return next;
}

/** Dashboard home: one card per section with its draft/live counts. */
export default function AdminOverview() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [failed, setFailed] = useState(false);

  const apply = useCallback((next: Counts | null) => {
    if (next) setCounts(next);
    else setFailed(true);
  }, []);

  useEffect(() => {
    let live = true;
    void fetchCounts().then((next) => live && apply(next));
    return () => {
      live = false;
    };
  }, [apply]);

  function load() {
    setFailed(false);
    setCounts(null);
    void fetchCounts().then(apply);
  }

  return (
    <div>
      <h1 className="admin__title">Dashboard</h1>
      <p className="admin__muted">
        Pick what you want to update. Save a draft to finish later, or publish to put it live on the
        site right away.
      </p>
      {failed && (
        <div className="admin-card" role="alert">
          <p className="admin__error">
            Couldn&apos;t load your content. The server may be waking up.
          </p>
          <Button variant="pink" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      )}
      <ul className="admin-overview">
        {ORDER.map((name) => {
          const config = ADMIN_RESOURCES[name];
          const c = counts?.[name];
          return (
            <li key={name}>
              <Link className="admin-card admin-overview__card" href={`/admin/${name}`}>
                <span className="admin-overview__name">{config.plural}</span>
                <span className="admin__muted admin__small">{config.intro}</span>
                <span className="admin-overview__counts" aria-live="polite">
                  {counts === null && !failed
                    ? "Loading…"
                    : c
                      ? `${c.live} live · ${c.drafts} drafts`
                      : "Couldn't load"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
