import type { Metadata } from "next";
import GalleryHero from "@/components/GalleryHero";
import GalleryFeatured from "@/components/GalleryFeatured";
import GalleryBrowser from "@/components/GalleryBrowser";
import JoinSection from "@/components/JoinSection";
import { getGalleryPhotos } from "@/api/client";
import { fromPublishedPhoto, GALLERY_ITEMS, type GalleryItem } from "@/lib/gallery";
import "@/styles/gallery.css";

export const metadata: Metadata = {
  title: "Gallery — ELi",
  description:
    "Moments from the ELi community: Engineering Ladies Day, outreach, training and more.",
};

// Photos published from the admin dashboard; refreshed at most a minute later.
export const revalidate = 60;

async function loadItems(): Promise<GalleryItem[]> {
  try {
    const photos = await getGalleryPhotos();
    if (photos.length > 0) return photos.map(fromPublishedPhoto);
  } catch (error) {
    // The placeholders below are a safe fallback: they're visibly placeholders,
    // never stand-in photos, so the page still works if the API is down.
    console.error("[gallery] Couldn't load published photos:", error);
  }
  return GALLERY_ITEMS;
}

export default async function GalleryPage() {
  const items = await loadItems();
  return (
    <div className="gallery-page">
      <GalleryHero items={items} />
      <GalleryFeatured items={items} />
      <GalleryBrowser items={items} />
      <JoinSection />
    </div>
  );
}
