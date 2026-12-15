import AdminShell from "@/components/AdminShell";
import AdminOverview from "@/components/AdminOverview";

export default function AdminPage() {
  return (
    <AdminShell active="overview">
      <AdminOverview />
    </AdminShell>
  );
}
