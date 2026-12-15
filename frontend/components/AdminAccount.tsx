"use client";

import { useState, type FormEvent } from "react";
import Button from "./Button";
import { adminAuth } from "@/api/client";

export default function AdminAccount() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (next.length < 12)
      return setMessage({ kind: "error", text: "Your new password needs at least 12 characters." });
    if (next !== confirm)
      return setMessage({ kind: "error", text: "The two new passwords don't match." });
    setBusy(true);
    setMessage(null);
    try {
      await adminAuth.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setMessage({ kind: "ok", text: "Password changed." });
    } catch (err) {
      setMessage({ kind: "error", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    {
      id: "current-password",
      label: "Current password",
      value: current,
      set: setCurrent,
      auto: "current-password",
    },
    { id: "new-password", label: "New password", value: next, set: setNext, auto: "new-password" },
    {
      id: "confirm-password",
      label: "New password again",
      value: confirm,
      set: setConfirm,
      auto: "new-password",
    },
  ];

  return (
    <form className="admin-card admin-card--narrow" onSubmit={submit} noValidate>
      <h1 className="admin__title">Your account</h1>
      <p className="admin__muted">
        Change your password. Use at least 12 characters; a short sentence works well.
      </p>
      {fields.map((f) => (
        <div className="admin-field" key={f.id}>
          <label className="admin-field__label" htmlFor={f.id}>
            {f.label}
          </label>
          <input
            id={f.id}
            className="admin-field__input"
            type="password"
            autoComplete={f.auto}
            value={f.value}
            onChange={(e) => f.set(e.target.value)}
          />
        </div>
      ))}
      {message && (
        <p
          className={message.kind === "ok" ? "admin__notice" : "admin__error"}
          role={message.kind === "ok" ? "status" : "alert"}
        >
          {message.text}
        </p>
      )}
      <Button variant="pink" type="submit" disabled={busy}>
        {busy ? "Saving…" : "Change password"}
      </Button>
    </form>
  );
}
