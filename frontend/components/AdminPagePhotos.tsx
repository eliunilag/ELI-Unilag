"use client";

import { useEffect, useState } from "react";
import Button from "./Button";
import AdminField from "./AdminField";
import { adminPagePhotos } from "@/api/client";
import { validateForm, type FieldConfig, type FormValues } from "@/lib/admin/resources";
import type { AdminPagePhotoSlot, PagePhotoSlot } from "@/types/content";

// /admin/page-photos: fixed photo spots on the site (the About page's key
// moments). Each spot shows a placeholder until a photo is set here. No
// drafts: saving puts the photo live.

const FIELDS: FieldConfig[] = [
  { name: "imageUrl", label: "Photo", type: "image", folder: "pages", required: true },
  {
    name: "alt",
    label: "Describe the photo",
    type: "text",
    required: true,
    minLength: 3,
    maxLength: 300,
    hint: "For people using screen readers, e.g. “Students at the ELD 2025 workshop”.",
  },
];

type Draft = { values: FormValues; errors: Record<string, string> };

function withoutSlot<T>(map: Partial<Record<PagePhotoSlot, T>>, slot: PagePhotoSlot) {
  const next = { ...map };
  delete next[slot];
  return next;
}

const str = (v: string | boolean | undefined) => (typeof v === "string" ? v.trim() : "");

export default function AdminPagePhotos() {
  const [slots, setSlots] = useState<AdminPagePhotoSlot[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [drafts, setDrafts] = useState<Partial<Record<PagePhotoSlot, Draft>>>({});
  const [busy, setBusy] = useState<PagePhotoSlot | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let live = true;
    adminPagePhotos
      .list()
      .then((data) => {
        if (!live) return;
        setSlots(data);
        setLoadError("");
      })
      .catch((error: Error) => {
        if (live) setLoadError(error.message);
      });
    return () => {
      live = false;
    };
  }, [reloadKey]);

  const draftFor = (s: AdminPagePhotoSlot): Draft =>
    drafts[s.slot] ?? {
      values: { imageUrl: s.photo?.imageUrl ?? "", imagePublicId: "", alt: s.photo?.alt ?? "" },
      errors: {},
    };

  async function act(slot: AdminPagePhotoSlot, action: () => Promise<void>, done: string) {
    setBusy(slot.slot);
    setNotice("");
    try {
      await action();
      setSlots(await adminPagePhotos.list());
      setDrafts((current) => withoutSlot(current, slot.slot));
      setNotice(done);
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(null);
    }
  }

  function save(slot: AdminPagePhotoSlot) {
    const draft = draftFor(slot);
    const errors = validateForm({ fields: FIELDS }, draft.values);
    if (!str(draft.values.imageUrl)) errors.imageUrl = "Choose a photo to upload.";
    if (Object.keys(errors).length > 0) {
      setDrafts({ ...drafts, [slot.slot]: { ...draft, errors } });
      return;
    }
    const publicId = str(draft.values.imagePublicId);
    void act(
      slot,
      () =>
        adminPagePhotos.set(slot.slot, {
          imageUrl: str(draft.values.imageUrl),
          // Same photo as before: the API keeps its stored id.
          imagePublicId: publicId || null,
          alt: str(draft.values.alt),
        }),
      `Saved the "${slot.label}" photo. It's live.`,
    );
  }

  function clear(slot: AdminPagePhotoSlot) {
    if (!window.confirm(`Remove the "${slot.label}" photo? The placeholder shows again.`)) return;
    void act(slot, () => adminPagePhotos.clear(slot.slot), `Removed the "${slot.label}" photo.`);
  }

  const header = (
    <div className="admin-manager__head">
      <div>
        <h2 className="admin__subtitle">Page photos</h2>
        <p className="admin__muted">
          Fixed photo spots on the site. A spot shows its placeholder until you add a photo here.
          Saving puts it live (the page refreshes within a minute). Gallery photos are managed in
          Gallery.
        </p>
      </div>
    </div>
  );

  if (loadError && !slots) {
    return (
      <>
        {header}
        <div className="admin-card">
          <p className="admin__error">{loadError}</p>
          <Button variant="paper" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </Button>
        </div>
      </>
    );
  }

  if (!slots) {
    return (
      <>
        {header}
        <p className="admin__muted" role="status">
          Loading photo spots…
        </p>
      </>
    );
  }

  return (
    <>
      {header}
      <p className="admin__notice" role="status">
        {notice}
      </p>
      <ul className="admin-team__groups">
        {slots.map((slot) => {
          const draft = draftFor(slot);
          const changed = Boolean(drafts[slot.slot]);
          return (
            <li key={slot.slot} className="admin-card">
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  save(slot);
                }}
              >
                <p className="admin-item__meta">{slot.page}</p>
                <h3 className="admin__subtitle">
                  {slot.label}
                  <span className={`admin-pill admin-pill--${slot.photo ? "published" : "draft"}`}>
                    {slot.photo ? "Photo live" : "Placeholder"}
                  </span>
                </h3>
                {/* Field ids must be unique per spot, so each name is prefixed with the
                    slot. The photo field reads imageUrl itself, so keep the plain names too. */}
                {FIELDS.map((field) => {
                  const scoped = { ...field, name: `${slot.slot}-${field.name}` };
                  const values: FormValues = {
                    ...draft.values,
                    ...Object.fromEntries(
                      Object.entries(draft.values).map(([k, v]) => [`${slot.slot}-${k}`, v]),
                    ),
                  };
                  return (
                    <AdminField
                      key={field.name}
                      field={scoped}
                      values={values}
                      error={draft.errors[field.name]}
                      onChange={(changes) => {
                        const unscoped = Object.fromEntries(
                          Object.entries(changes).map(([k, v]) => [
                            k.replace(`${slot.slot}-`, ""),
                            v,
                          ]),
                        );
                        setDrafts({
                          ...drafts,
                          [slot.slot]: {
                            values: { ...draft.values, ...unscoped },
                            errors: draft.errors,
                          },
                        });
                      }}
                    />
                  );
                })}
                <div className="admin-form__buttons">
                  <Button variant="pink" type="submit" disabled={busy !== null || !changed}>
                    {busy === slot.slot ? "Saving…" : "Save"}
                  </Button>
                  {changed && (
                    <Button
                      variant="paper"
                      type="button"
                      disabled={busy !== null}
                      onClick={() => setDrafts((current) => withoutSlot(current, slot.slot))}
                    >
                      Undo changes
                    </Button>
                  )}
                  {slot.photo && !changed && (
                    <button
                      type="button"
                      className="admin__link admin__link--danger"
                      disabled={busy !== null}
                      onClick={() => clear(slot)}
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}
