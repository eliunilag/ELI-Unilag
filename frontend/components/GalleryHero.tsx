import Section from "./Section";
import Button from "./Button";
import GalleryMedia from "./GalleryMedia";
import type { GalleryItem } from "@/lib/gallery";

export default function GalleryHero({ items }: { items: GalleryItem[] }) {
  return (
    <Section id="gallery-hero" ariaLabelledBy="gallery-hero-title" className="gallery-hero">
      <div className="gallery-hero__copy">
        <p className="gallery-eyebrow">Gallery</p>
        <h1 className="display gallery-hero__title" id="gallery-hero-title">
          Moments that make <span>ELi</span>
        </h1>
        <p className="section__lede">
          Learning together, building together and celebrating together. Take a look inside our
          community.
        </p>
        <div className="gallery-hero__actions">
          <Button variant="pink" size="lg" href="#gallery">
            Browse the gallery
          </Button>
        </div>
      </div>

      {/* Three tilted "printed photos" built from the first gallery items */}
      <div className="gallery-hero__stack" aria-hidden="true">
        {items.slice(0, 3).map((item) => (
          <div key={item.id} className="gallery-hero__frame">
            <GalleryMedia item={item} className="gallery-hero__media" />
          </div>
        ))}
      </div>
    </Section>
  );
}
