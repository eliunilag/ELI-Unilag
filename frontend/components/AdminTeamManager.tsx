"use client";

import { useEffect, useRef, useState } from "react";
import Button from "./Button";
import AdminField from "./AdminField";
import { adminTeam, type TeamMemberInput } from "@/api/client";
import { validateForm, type FieldConfig, type FormValues } from "@/lib/admin/resources";
import { TAG_COLORS } from "@/lib/team";
import type { AdminTeamGroup, AdminTeamMember, TagColor, TeamGroup } from "@/types/content";

// /admin/team: the About page's leadership tags. A tag is an executive role or
// a team; each holds any number of people, each with an optional photo.
// Unlike the other sections there are no drafts: every change is live.

type Kind = TeamGroup["kind"];

type FormState =
  | { type: "group"; kind: Kind; id?: string; values: FormValues; errors: Record<string, string> }
  | {
      type: "member";
      groupId: string;
      id?: string;
      values: FormValues;
      errors: Record<string, string>;
    };

const GROUP_FIELDS: FieldConfig[] = [
  {
    name: "label",
    label: "Tag title",
    type: "text",
    required: true,
    minLength: 2,
    maxLength: 80,
    hint: 'A role (e.g. "Chairperson") or a team (e.g. "Design").',
  },
  { name: "color", label: "Strip colour", type: "select", required: true, options: TAG_COLORS },
];

const memberFields = (groups: AdminTeamGroup[]): FieldConfig[] => [
  { name: "imageUrl", label: "Photo", type: "image", folder: "team" },
  { name: "name", label: "Name", type: "text", required: true, minLength: 2, maxLength: 120 },
  {
    name: "role",
    label: "Role on the tag",
    type: "text",
    maxLength: 60,
    hint: 'e.g. "Lead" or "Deputy". Leave empty on executive tags.',
  },
  {
    name: "groupId",
    label: "Tag",
    type: "select",
    required: true,
    options: groups.map((g) => ({ value: g.id, label: g.label })),
  },
];

const KIND_TEXT: Record<Kind, { title: string; intro: string; add: string }> = {
  executive: {
    title: "Executives",
    intro: "Large tags at the top of the team section, one per role.",
    add: "New executive tag",
  },
  team: {
    title: "Teams",
    intro: "One tag per team, usually with its lead and deputy.",
    add: "New team tag",
  },
};

const str = (v: string | boolean | undefined) => (typeof v === "string" ? v.trim() : "");

export default function AdminTeamManager() {
  const [groups, setGroups] = useState<AdminTeamGroup[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const formHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let live = true;
    adminTeam
      .list()
      .then((data) => {
        if (!live) return;
        setGroups(data);
        setLoadError("");
      })
      .catch((error: Error) => {
        if (live) setLoadError(error.message);
      });
    return () => {
      live = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (form) formHeading.current?.focus();
    // Focus only when a different form opens, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form?.type, form?.id, form?.type === "group" ? form.kind : form?.groupId]);

  /** Runs a change, then reloads the list so the order and ids are the API's. */
  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setNotice("");
    try {
      await action();
      setGroups(await adminTeam.list());
      setNotice(done);
      return true;
    } catch (error) {
      setNotice((error as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function openGroup(kind: Kind, group?: AdminTeamGroup) {
    setNotice("");
    setForm({
      type: "group",
      kind,
      id: group?.id,
      values: { label: group?.label ?? "", color: group?.color ?? "pink" },
      errors: {},
    });
  }

  function openMember(groupId: string, member?: AdminTeamMember) {
    setNotice("");
    setForm({
      type: "member",
      groupId,
      id: member?.id,
      values: {
        name: member?.name ?? "",
        role: member?.role ?? "",
        imageUrl: member?.imageUrl ?? "",
        imagePublicId: member?.imagePublicId ?? "",
        groupId,
      },
      errors: {},
    });
  }

  async function save() {
    if (!form || !groups) return;
    const fields = form.type === "group" ? GROUP_FIELDS : memberFields(groups);
    const errors = validateForm({ fields }, form.values);
    if (Object.keys(errors).length > 0) {
      setForm({ ...form, errors });
      return;
    }
    const v = form.values;
    let ok: boolean;
    if (form.type === "group") {
      const input = { label: str(v.label), color: str(v.color) as TagColor };
      ok = form.id
        ? await run(
            () => adminTeam.updateGroup(form.id!, input),
            `Saved "${input.label}". It's live.`,
          )
        : await run(
            () => adminTeam.createGroup({ ...input, kind: form.kind }),
            `Added "${input.label}". It's live.`,
          );
    } else {
      const input: TeamMemberInput = {
        groupId: str(v.groupId),
        name: str(v.name),
        role: str(v.role) || null,
        imageUrl: str(v.imageUrl) || null,
        imagePublicId: str(v.imagePublicId) || null,
      };
      ok = form.id
        ? await run(
            () => adminTeam.updateMember(form.id!, input),
            `Saved ${input.name}. It's live.`,
          )
        : await run(() => adminTeam.createMember(input), `Added ${input.name}. It's live.`);
    }
    if (ok) setForm(null);
  }

  function removeGroup(group: AdminTeamGroup) {
    const people = group.members.length;
    const extra =
      people > 0 ? ` and the ${people} ${people === 1 ? "person" : "people"} on it` : "";
    if (!window.confirm(`Delete the "${group.label}" tag${extra}? This can't be undone.`)) return;
    setForm(null);
    void run(() => adminTeam.removeGroup(group.id), `Deleted "${group.label}".`);
  }

  function removeMember(member: AdminTeamMember) {
    if (!window.confirm(`Remove ${member.name} from the About page? This can't be undone.`)) return;
    setForm(null);
    void run(() => adminTeam.removeMember(member.id), `Removed ${member.name}.`);
  }

  function renderForm() {
    if (!form || !groups) return null;
    const isGroup = form.type === "group";
    const fields = isGroup ? GROUP_FIELDS : memberFields(groups);
    const heading = isGroup
      ? form.id
        ? "Edit tag"
        : KIND_TEXT[form.kind].add
      : form.id
        ? "Edit person"
        : "Add a person";
    return (
      <form
        className="admin-card admin-team__form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <h3 className="admin__subtitle" ref={formHeading} tabIndex={-1}>
          {heading}
        </h3>
        {fields.map((field) => (
          <AdminField
            key={field.name}
            field={field}
            values={form.values}
            error={form.errors[field.name]}
            onChange={(changes) =>
              setForm({ ...form, values: { ...form.values, ...changes } } as FormState)
            }
          />
        ))}
        {!isGroup && str(form.values.imageUrl) && (
          <button
            type="button"
            className="admin__link admin__link--danger"
            onClick={() =>
              setForm({ ...form, values: { ...form.values, imageUrl: "", imagePublicId: "" } })
            }
          >
            Remove photo
          </button>
        )}
        <div className="admin-form__buttons">
          <Button variant="pink" type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
          <Button variant="paper" type="button" onClick={() => setForm(null)} disabled={busy}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  const header = (
    <div className="admin-manager__head">
      <div>
        <h2 className="admin__subtitle">Team</h2>
        <p className="admin__muted">
          The name tags in the About page&rsquo;s team section. Add any number of people to a tag;
          their photos overlap like printed snapshots. Changes go live straight away (the page
          refreshes within a minute).
        </p>
      </div>
      <div className="admin-manager__actions">
        <Button variant="paper" size="sm" href="/about#team" target="_blank" rel="noopener">
          View on the site
        </Button>
      </div>
    </div>
  );

  if (loadError && !groups) {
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

  if (!groups) {
    return (
      <>
        {header}
        <p className="admin__muted" role="status">
          Loading the team…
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

      {(["executive", "team"] as const).map((kind) => {
        const list = groups.filter((g) => g.kind === kind);
        const text = KIND_TEXT[kind];
        const addingHere = form?.type === "group" && form.kind === kind && !form.id;
        return (
          <section key={kind} className="admin-team__kind" aria-labelledby={`team-${kind}`}>
            <div className="admin-manager__head">
              <div>
                <h3 className="admin-team__kind-title" id={`team-${kind}`}>
                  {text.title} ({list.length})
                </h3>
                <p className="admin__muted admin__small">{text.intro}</p>
              </div>
              <div className="admin-manager__actions">
                <Button
                  variant="pink"
                  size="sm"
                  onClick={() => openGroup(kind)}
                  disabled={busy || addingHere}
                >
                  {text.add}
                </Button>
              </div>
            </div>

            {addingHere && renderForm()}

            {list.length === 0 ? (
              <div className="admin-card admin-empty">
                <p>
                  No {text.title.toLowerCase()} tags yet. Add the first with &ldquo;{text.add}
                  &rdquo;.
                </p>
              </div>
            ) : (
              <ul className="admin-team__groups">
                {list.map((group, gi) => {
                  const editingGroup = form?.type === "group" && form.id === group.id;
                  const memberForm = form?.type === "member" && form.groupId === group.id;
                  return (
                    <li key={group.id} className="admin-card admin-team__group">
                      <div className="admin-team__group-head">
                        <p className={`admin-team__strip admin-team__strip--${group.color}`}>
                          {group.label}
                        </p>
                        <div className="admin-item__actions">
                          <Button
                            variant="paper"
                            size="sm"
                            onClick={() =>
                              run(
                                () => adminTeam.moveGroup(group.id, "up"),
                                `Moved "${group.label}" up.`,
                              )
                            }
                            disabled={busy || gi === 0}
                            aria-label={`Move ${group.label} up`}
                          >
                            ↑
                          </Button>
                          <Button
                            variant="paper"
                            size="sm"
                            onClick={() =>
                              run(
                                () => adminTeam.moveGroup(group.id, "down"),
                                `Moved "${group.label}" down.`,
                              )
                            }
                            disabled={busy || gi === list.length - 1}
                            aria-label={`Move ${group.label} down`}
                          >
                            ↓
                          </Button>
                          <Button
                            variant="paper"
                            size="sm"
                            onClick={() => openGroup(kind, group)}
                            disabled={busy}
                          >
                            Edit tag
                          </Button>
                          <button
                            type="button"
                            className="admin__link admin__link--danger"
                            onClick={() => removeGroup(group)}
                            disabled={busy}
                          >
                            Delete tag
                          </button>
                        </div>
                      </div>

                      {editingGroup && renderForm()}

                      {group.members.length === 0 ? (
                        <p className="admin__muted admin__small">Nobody on this tag yet.</p>
                      ) : (
                        <ul className="admin-list">
                          {group.members.map((member, mi) => (
                            <li key={member.id} className="admin-item">
                              {member.imageUrl ? (
                                <img className="admin-item__thumb" src={member.imageUrl} alt="" />
                              ) : (
                                <span className="admin-item__thumb admin-team__no-photo">
                                  No photo
                                </span>
                              )}
                              <div className="admin-item__text">
                                <p className="admin-item__title">{member.name}</p>
                                <p className="admin-item__meta">{member.role || "No role shown"}</p>
                              </div>
                              <div className="admin-item__actions">
                                <Button
                                  variant="paper"
                                  size="sm"
                                  onClick={() =>
                                    run(
                                      () => adminTeam.moveMember(member.id, "up"),
                                      `Moved ${member.name} up.`,
                                    )
                                  }
                                  disabled={busy || mi === 0}
                                  aria-label={`Move ${member.name} up`}
                                >
                                  ↑
                                </Button>
                                <Button
                                  variant="paper"
                                  size="sm"
                                  onClick={() =>
                                    run(
                                      () => adminTeam.moveMember(member.id, "down"),
                                      `Moved ${member.name} down.`,
                                    )
                                  }
                                  disabled={busy || mi === group.members.length - 1}
                                  aria-label={`Move ${member.name} down`}
                                >
                                  ↓
                                </Button>
                                <Button
                                  variant="paper"
                                  size="sm"
                                  onClick={() => openMember(group.id, member)}
                                  disabled={busy}
                                >
                                  Edit
                                </Button>
                                <button
                                  type="button"
                                  className="admin__link admin__link--danger"
                                  onClick={() => removeMember(member)}
                                  disabled={busy}
                                >
                                  Remove
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}

                      {memberForm ? (
                        renderForm()
                      ) : (
                        <Button
                          variant="paper"
                          size="sm"
                          onClick={() => openMember(group.id)}
                          disabled={busy}
                        >
                          Add a person
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}
