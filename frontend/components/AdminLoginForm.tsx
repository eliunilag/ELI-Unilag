"use client";

import { useState, type FormEvent } from "react";
import Button from "./Button";
import { adminAuth } from "@/api/client";
import type { SessionAdmin } from "@/types/content";

export default function AdminLoginForm({
  onSignedIn,
}: {
  onSignedIn: (admin: SessionAdmin) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { admin } = await adminAuth.login(email.trim(), password);
      onSignedIn(admin);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="admin-card admin-card--narrow" onSubmit={submit} noValidate>
      <h1 className="admin__title">ELi admin</h1>
      <p className="admin__muted">
        Log in to update events, opportunities, announcements and the gallery.
      </p>
      <div className="admin-field">
        <label className="admin-field__label" htmlFor="login-email">
          Email
        </label>
        <input
          id="login-email"
          className="admin-field__input"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="admin-field">
        <label className="admin-field__label" htmlFor="login-password">
          Password
        </label>
        <input
          id="login-password"
          className="admin-field__input"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error && (
        <p className="admin__error" role="alert">
          {error}
        </p>
      )}
      <Button variant="pink" type="submit" disabled={busy}>
        {busy ? "Logging in…" : "Log in"}
      </Button>
      <p className="admin__muted admin__small">
        No account, or forgot your password? Ask the ELi tech team to set one up for you.
      </p>
    </form>
  );
}
