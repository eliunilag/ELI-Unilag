import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
import AdminContentManager from "@/components/AdminContentManager";

export const metadata: Metadata = { title: "Events — ELi admin" };

export default function AdminEventsPage() {
  return (
    <AdminShell active="events">
      <AdminContentManager resource="events" />
    </AdminShell>
  );
}
