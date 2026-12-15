import type { Announcement, GalleryPhoto, Opportunity } from "@/types/content";

// Local-development samples, used only when NEXT_PUBLIC_USE_MOCKS=true (never
// in production). Clearly labelled so they can't pass for real posts.

export const mockOpportunities: Opportunity[] = [
  {
    id: "sample-1",
    title: "Sample internship listing",
    organization: "Sample company",
    type: "internship",
    description: "This is sample text shown in local development only.",
    applyUrl: "https://example.com",
    location: "Lagos",
    deadline: null,
    publishedAt: null,
  },
];

export const mockAnnouncements: Announcement[] = [
  {
    id: "sample-1",
    title: "Sample announcement",
    body: "This is sample text shown in local development only.",
    linkUrl: null,
    linkLabel: null,
    publishedAt: null,
  },
];

// Empty: the Gallery page shows its own photo placeholders instead.
export const mockGalleryPhotos: GalleryPhoto[] = [];
