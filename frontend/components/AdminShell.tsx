"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Button from "./Button";
import Section from "./Section";
import AdminLoginForm from "./AdminLoginForm";
import { adminAuth, ApiError } from "@/api/client";
import type { SessionAdmin } from "@/types/content";

export type AdminSection =
  | "overview"
  | "events"
  | "opportunities"
  | "announcements"
  | "gallery"
  | "team"
  | "page-photos"
  | "account";

const NAV: { id: AdminSection; href: string; label: string }[] = [
  { id: "overview", href: "/admin", label: "Overview" },
  { id: "events", href: "/admin/events", label: "Events" },
  { id: "opportunities", href: "/admin/opportunities", label: "Opportunities" },
  { id: "announcements", href: "/admin/announcements", label: "Announcements" },
  { id: "gallery", href: "/admin/gallery", label: "Gallery" },
  { id: "team", href: "/admin/team", label: "Team" },
  { id: "page-photos", href: "/admin/page-photos", label: "Page photos" },
  { id: "account", href: "/admin/account", label: "Account" },
];

type Session =
  | { state: "loading" }
  | { state: "signed-out" }
  | { state: "error"; message: string }
  | { state: "signed-in"; admin: SessionAdmin };

async function fetchSession(): Promise<Session> {
  try {
    const { admin } = await adminAuth.me();
    return { state: "signed-in", admin };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return { state: "signed-out" };
    return { state: "error", message: (error as Error).message };
  }
}

/** Wraps every /admin page: checks the login, shows the login form or the dashboard. */
export default function AdminShell({
  active,
  children,
}: {
  active: AdminSection;
  children: ReactNode;
}) {
  const [session, setSession] = useState<Session>({ state: "loading" });

  useEffect(() => {
    let live = true;
    void fetchSession().then((next) => live && setSession(next));
    return () => {
      live = false;
    };
  }, []);

  const check = useCallback(() => {
    setSession({ state: "loading" });
    void fetchSession().then(setSession);
  }, []);

  async function logOut() {
    try {
      await adminAuth.logout();
    } finally {
      setSession({ state: "signed-out" });
    }
  }

  if (session.state === "loading") {
    return (
      <Section id="admin" className="admin">
        <p className="admin__status" role="status">
          Checking your login…
        </p>
      </Section>
    );
  }

  if (session.state === "error") {
    return (
      <Section id="admin" className="admin">
        <div className="admin-card admin-card--narrow" role="alert">
          <h1 className="admin__title">Can&apos;t load the dashboard</h1>
          <p className="admin__muted">{session.message}</p>
          <Button variant="pink" onClick={check}>
            Try again
          </Button>
        </div>
      </Section>
    );
  }

  if (session.state === "signed-out") {
    return (
      <Section id="admin" className="admin">
        <AdminLoginForm onSignedIn={(admin) => setSession({ state: "signed-in", admin })} />
      </Section>
    );
  }

  return (
    <Section id="admin" className="admin">
      <div className="admin__bar">
        <p className="admin__hello">
          Signed in as <strong>{session.admin.name}</strong>
        </p>
        <Button variant="paper" size="sm" onClick={logOut}>
          Log out
        </Button>
      </div>
      <nav className="admin__nav" aria-label="Dashboard sections">
        {NAV.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="admin__nav-link"
            aria-current={item.id === active ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="admin__body">{children}</div>
    </Section>
  );
}
