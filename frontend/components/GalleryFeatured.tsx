"use client";

import { useRef, useState } from "react";
import Section from "./Section";
import GalleryMedia from "./GalleryMedia";
import GalleryLightbox from "./GalleryLightbox";
import { getCategory, type GalleryItem } from "@/lib/gallery";

export default function GalleryFeatured({ items }: { items: GalleryItem[] }) {
  const FEATURED = items.filter((item) => item.featured);
  const trackRef = useRef<HTMLUListElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (FEATURED.length === 0) return null;

  function scrollTrack(direction: 1 | -1) {
    const track = trackRef.current;
    if (track) track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <Section id="featured" ariaLabelledBy="featured-title" className="gallery-featured">
      <div className="gallery-featured__head">
        <div>
          <p className="gallery-eyebrow">Featured</p>
          <h2 className="display" id="featured-title">
            Featured moments
          </h2>
        </div>
        <div className="gallery-featured__controls">
          <button
            type="button"
            className="gallery-round-btn"
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll featured moments left"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="gallery-round-btn"
            onClick={() => scrollTrack(1)}
            aria-label="Scroll featured moments right"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <ul className="gallery-featured__track" ref={trackRef}>
        {FEATURED.map((item, i) => (
          <li key={item.id} className="gallery-featured__item">
            <button
              type="button"
              className="gallery-featured__card"
              aria-label={`View ${item.title}`}
              onClick={() => setOpenIndex(i)}
            >
              <GalleryMedia item={item} className="gallery-featured__media" />
              <span className="gallery-featured__info">
                <span className="gallery-tag">{getCategory(item.category).label}</span>
                <b>{item.title}</b>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <GalleryLightbox
        items={FEATURED}
        index={openIndex}
        onChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </Section>
  );
}
