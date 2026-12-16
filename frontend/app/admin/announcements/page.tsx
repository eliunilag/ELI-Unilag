import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
import AdminContentManager from "@/components/AdminContentManager";

export const metadata: Metadata = { title: "Announcements — ELi admin" };

export default function AdminAnnouncementsPage() {
  return (
    <AdminShell active="announcements">
      <AdminContentManager resource="announcements" />
    </AdminShell>
  );
}
