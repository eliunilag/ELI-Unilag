import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
import AdminContentManager from "@/components/AdminContentManager";

export const metadata: Metadata = { title: "Gallery — ELi admin" };

export default function AdminGalleryPage() {
  return (
    <AdminShell active="gallery">
      <AdminContentManager resource="gallery" />
    </AdminShell>
  );
}
