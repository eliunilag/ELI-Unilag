import Section from "./Section";
import PhotoPlaceholder from "./PhotoPlaceholder";
import { getPagePhotos } from "@/api/client";
import type { PagePhoto } from "@/types/content";

// The header photo (the ELi team in merch) is set in the dashboard under
// Page photos ("about-hero"). Until then, or if the API can't be reached,
// the frame shows a PhotoPlaceholder.
async function loadPhoto(): Promise<PagePhoto | undefined> {
  try {
    return (await getPagePhotos())["about-hero"];
  } catch (error) {
    console.error("[about] Couldn't load the header photo:", error);
    return undefined;
  }
}

export default async function AboutHero() {
  const photo = await loadPhoto();

  return (
    <Section id="about-hero" ariaLabelledBy="about-hero-title" className="about-hero">
      <div className="about-hero__copy">
        <p className="about-eyebrow">About us</p>
        <h1 className="display about-hero__title" id="about-hero-title">
          Where women in <span className="about-hero__highlight">engineering</span> thrive
        </h1>
        <p className="section__lede">
          ELi empowers women in engineering and STEM at the University of Lagos through education,
          mentorship and skill-building.
        </p>
      </div>

      <div className="about-hero__photo">
        {photo ? (
          <img className="about-hero__img" src={photo.imageUrl} alt={photo.alt} />
        ) : (
          <PhotoPlaceholder
            label="ELi team in merch"
            color="var(--purple)"
            onColor="var(--paper)"
          />
        )}
        <img
          className="about-hero__sticker about-hero__sticker--gear"
          src="/assets/img/gear-pink.svg"
          alt=""
        />
        <img
          className="about-hero__sticker about-hero__sticker--sparkle"
          src="/assets/img/sparkle-fat.svg"
          alt=""
        />
      </div>
    </Section>
  );
}
