"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Button from "./Button";
import AdminField from "./AdminField";
import { adminContent, ApiError, type AdminRecord, type AdminResourceName } from "@/api/client";
import {
  ADMIN_RESOURCES,
  validateForm,
  type FormValues,
  type ResourceConfig,
} from "@/lib/admin/resources";
import type { ContentStatus } from "@/types/content";

type Item = AdminRecord[AdminResourceName];
type Filter = "all" | ContentStatus;

type ListState =
  | { state: "loading" }
  | { state: "error"; message: string; expired: boolean }
  | { state: "ready"; items: Item[]; calendarConnected?: boolean };

type Editing = { id: string | null; status: ContentStatus; values: FormValues };

const isRepeating = (item: Item) => "repeating" in item && item.repeating;
const calendarLink = (item: Item) => ("calendarLink" in item ? item.calendarLink : null);

async function fetchList(resource: AdminResourceName): Promise<ListState> {
  try {
    const data = await adminContent.list(resource);
    return { state: "ready", items: data.items, calendarConnected: data.calendarConnected };
  } catch (error) {
    return {
      state: "error",
      message: (error as Error).message,
      expired: error instanceof ApiError && error.status === 401,
    };
  }
}

/** Lists, creates, edits, publishes and deletes one kind of content. */
export default function AdminContentManager({ resource }: { resource: AdminResourceName }) {
  const config = ADMIN_RESOURCES[resource] as unknown as ResourceConfig;
  const [list, setList] = useState<ListState>({ state: "loading" });
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const formHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let live = true;
    void fetchList(resource).then((next) => live && setList(next));
    return () => {
      live = false;
    };
  }, [resource]);

  const load = useCallback(async () => {
    setList({ state: "loading" });
    setList(await fetchList(resource));
  }, [resource]);

  useEffect(() => {
    if (editing) formHeading.current?.focus();
    // Focus the form only when it opens, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing?.id, editing === null]);

  const calendarOff =
    resource === "events" && list.state === "ready" && list.calendarConnected === false;

  function open(item: Item | null) {
    setErrors({});
    setFormError("");
    setNotice("");
    setEditing(
      item
        ? { id: item.id, status: item.status, values: config.toForm(item) }
        : { id: null, status: "draft", values: config.empty() },
    );
  }

  async function save(target: ContentStatus) {
    if (!editing) return;
    const found = validateForm(config, editing.values);
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const input = { ...config.toInput(editing.values), status: target };
      if (editing.id) await adminContent.update(resource, editing.id, input);
      else await adminContent.create(resource, input);
      setEditing(null);
      setNotice(target === "published" ? "Published. It's live on the site." : "Saved as a draft.");
      await load();
    } catch (error) {
      setFormError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(item: Item, status: ContentStatus) {
    setNotice("");
    try {
      await adminContent.update(resource, item.id, { status });
      setNotice(
        status === "published"
          ? `"${config.summary(item).title}" is live.`
          : `"${config.summary(item).title}" moved to drafts.`,
      );
      await load();
    } catch (error) {
      setNotice((error as Error).message);
    }
  }

  async function remove(item: Item) {
    const title = config.summary(item).title;
    if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return;
    setNotice("");
    try {
      await adminContent.remove(resource, item.id);
      setNotice(`Deleted "${title}".`);
      if (editing?.id === item.id) setEditing(null);
      await load();
    } catch (error) {
      setNotice((error as Error).message);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void save(editing?.status === "published" ? "published" : calendarOff ? "draft" : "published");
  }

  const items = list.state === "ready" ? list.items : [];
  const shown = filter === "all" ? items : items.filter((i) => i.status === filter);
  const count = (s: ContentStatus) => items.filter((i) => i.status === s).length;

  return (
    <div className="admin-manager">
      <div className="admin-manager__head">
        <div>
          <h1 className="admin__title">{config.plural}</h1>
          <p className="admin__muted">{config.intro}</p>
        </div>
        <div className="admin-manager__actions">
          <Button variant="paper" size="sm" href={config.publicHref} target="_blank" rel="noopener">
            View on site
          </Button>
          <Button
            variant="pink"
            size="sm"
            onClick={() => open(null)}
            disabled={list.state !== "ready"}
          >
            New {config.singular}
          </Button>
        </div>
      </div>

      {calendarOff && (
        <p className="admin-note">
          Google Calendar isn&apos;t connected yet, so events can be saved as drafts but not
          published.
        </p>
      )}

      <p className="admin__notice" role="status" aria-live="polite">
        {notice}
      </p>

      {editing && (
        <form className="admin-card admin-form" onSubmit={onSubmit} noValidate>
          <h2 className="admin__subtitle" ref={formHeading} tabIndex={-1}>
            {editing.id ? `Edit ${config.singular}` : `New ${config.singular}`}
            <span className={`admin-pill admin-pill--${editing.status}`}>
              {editing.status === "published" ? "Live" : "Draft"}
            </span>
          </h2>
          {config.fields.map((field) => (
            <AdminField
              key={field.name}
              field={field}
              values={editing.values}
              error={errors[field.name]}
              onChange={(changes) =>
                setEditing((prev) =>
                  prev ? { ...prev, values: { ...prev.values, ...changes } } : prev,
                )
              }
            />
          ))}
          {formError && (
            <p className="admin__error" role="alert">
              {formError}
            </p>
          )}
          <div className="admin-form__buttons">
            {editing.status === "published" ? (
              <>
                <Button variant="pink" type="submit" disabled={busy}>
                  {busy ? "Saving…" : "Save changes"}
                </Button>
                <Button variant="paper" onClick={() => save("draft")} disabled={busy}>
                  Move to drafts
                </Button>
              </>
            ) : (
              <>
                <Button variant="pink" type="submit" disabled={busy || calendarOff}>
                  {busy ? "Saving…" : "Publish"}
                </Button>
                <Button variant="paper" onClick={() => save("draft")} disabled={busy}>
                  Save draft
                </Button>
              </>
            )}
            <button
              type="button"
              className="admin__link"
              onClick={() => setEditing(null)}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {list.state === "loading" && (
        <p className="admin__status" role="status">
          Loading {config.plural.toLowerCase()}…
        </p>
      )}

      {list.state === "error" && (
        <div className="admin-card" role="alert">
          <p className="admin__error">{list.message}</p>
          {list.expired ? (
            <Button variant="pink" size="sm" onClick={() => window.location.reload()}>
              Log in again
            </Button>
          ) : (
            <Button variant="pink" size="sm" onClick={load}>
              Try again
            </Button>
          )}
        </div>
      )}

      {list.state === "ready" && (
        <>
          <div className="admin-filters" role="group" aria-label="Show">
            {(["all", "draft", "published"] as const).map((f) => (
              <button
                key={f}
                type="button"
                className="admin-filters__btn"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === "all"
                  ? `All (${items.length})`
                  : f === "draft"
                    ? `Drafts (${count("draft")})`
                    : `Live (${count("published")})`}
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <div className="admin-card admin-empty">
              <p>
                {items.length === 0
                  ? `No ${config.plural.toLowerCase()} yet. Add the first one with "New ${config.singular}".`
                  : "Nothing here with this filter."}
              </p>
            </div>
          ) : (
            <ul className="admin-list">
              {shown.map((item) => {
                const summary = config.summary(item);
                const repeating = isRepeating(item);
                const link = calendarLink(item);
                return (
                  <li key={item.id} className="admin-item">
                    {summary.imageUrl && (
                      <img className="admin-item__thumb" src={summary.imageUrl} alt="" />
                    )}
                    <div className="admin-item__text">
                      <p className="admin-item__title">
                        {summary.title}
                        <span className={`admin-pill admin-pill--${item.status}`}>
                          {item.status === "published" ? "Live" : "Draft"}
                        </span>
                      </p>
                      <p className="admin-item__meta">{summary.meta.join(" · ")}</p>
                    </div>
                    <div className="admin-item__actions">
                      {repeating ? (
                        link && (
                          <Button
                            variant="paper"
                            size="sm"
                            href={link}
                            target="_blank"
                            rel="noopener"
                          >
                            Edit in Google Calendar
                          </Button>
                        )
                      ) : (
                        <>
                          <Button variant="paper" size="sm" onClick={() => open(item)}>
                            Edit
                          </Button>
                          {item.status === "draft" ? (
                            <Button
                              variant="paper"
                              size="sm"
                              onClick={() => setStatus(item, "published")}
                              disabled={calendarOff}
                            >
                              Publish
                            </Button>
                          ) : (
                            <Button
                              variant="paper"
                              size="sm"
                              onClick={() => setStatus(item, "draft")}
                            >
                              Unpublish
                            </Button>
                          )}
                          <button
                            type="button"
                            className="admin__link admin__link--danger"
                            onClick={() => remove(item)}
                          >
                            Delete<span className="sr-only"> {summary.title}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
