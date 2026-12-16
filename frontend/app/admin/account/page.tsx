import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
import AdminAccount from "@/components/AdminAccount";

export const metadata: Metadata = { title: "Account — ELi admin" };

export default function AdminAccountPage() {
  return (
    <AdminShell active="account">
      <AdminAccount />
    </AdminShell>
  );
}
