import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
import AdminContentManager from "@/components/AdminContentManager";

export const metadata: Metadata = { title: "Opportunities — ELi admin" };

export default function AdminOpportunitiesPage() {
  return (
    <AdminShell active="opportunities">
      <AdminContentManager resource="opportunities" />
    </AdminShell>
  );
}
