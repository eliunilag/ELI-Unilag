import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
import AdminTeamManager from "@/components/AdminTeamManager";

export const metadata: Metadata = { title: "Team — ELi admin" };

export default function AdminTeamPage() {
  return (
    <AdminShell active="team">
      <AdminTeamManager />
    </AdminShell>
  );
}
