"use client";

import { useState } from "react";
import Section from "./Section";
import GalleryMedia from "./GalleryMedia";
import GalleryLightbox from "./GalleryLightbox";
import {
  GALLERY_CATEGORIES,
  getCategory,
  type GalleryCategoryId,
  type GalleryItem,
} from "@/lib/gallery";

type Filter = GalleryCategoryId | "all";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  ...GALLERY_CATEGORIES,
];

// Filter buttons + photo grid + lightbox for the main gallery.
export default function GalleryBrowser({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const visible = filter === "all" ? items : items.filter((item) => item.category === filter);

  return (
    <Section id="gallery" ariaLabelledBy="gallery-title" className="gallery-browser">
      <div className="gallery-browser__head">
        <h2 className="display" id="gallery-title">
          All photos
        </h2>
        {/* aria-live: screen readers announce the new count when a filter changes */}
        <p className="gallery-browser__count" aria-live="polite">
          {visible.length} {visible.length === 1 ? "photo" : "photos"}
        </p>
      </div>

      <div className="gallery-filters" role="group" aria-label="Filter photos by event">
        {FILTERS.map((option) => (
          <button
            key={option.id}
            type="button"
            className="gallery-filter"
            aria-pressed={filter === option.id}
            onClick={() => setFilter(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <ul className="gallery-grid">
          {visible.map((item, i) => (
            <li key={item.id} className={`gallery-grid__item gallery-grid__item--${item.size}`}>
              <button
                type="button"
                className="gallery-grid__card"
                aria-label={`View ${item.title} (${getCategory(item.category).label})`}
                onClick={() => setOpenIndex(i)}
              >
                <GalleryMedia item={item} className="gallery-grid__media" />
                <span className="gallery-grid__label">{getCategory(item.category).label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="gallery-browser__empty">No photos from this event yet. Try another one.</p>
      )}

      <GalleryLightbox
        items={visible}
        index={openIndex}
        onChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </Section>
  );
}
