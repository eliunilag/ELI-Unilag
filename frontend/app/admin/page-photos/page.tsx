import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
import AdminPagePhotos from "@/components/AdminPagePhotos";

export const metadata: Metadata = { title: "Page photos — ELi admin" };

export default function AdminPagePhotosPage() {
  return (
    <AdminShell active="page-photos">
      <AdminPagePhotos />
    </AdminShell>
  );
}
