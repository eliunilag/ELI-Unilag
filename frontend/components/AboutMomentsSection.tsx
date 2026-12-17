import type { CSSProperties } from "react";
import Section from "./Section";
import Button from "./Button";
import PhotoPlaceholder from "./PhotoPlaceholder";
import { getPagePhotos } from "@/api/client";
import type { PagePhoto, PagePhotos, PagePhotoSlot } from "@/types/content";

// Each moment's photo is set in the dashboard (/admin/page-photos). Until one
// is uploaded, or if the API can't be reached, the row shows a PhotoPlaceholder.
async function loadPhotos(): Promise<PagePhotos> {
  try {
    return await getPagePhotos();
  } catch (error) {
    console.error("[about] Couldn't load page photos:", error);
    return {};
  }
}

function MomentPhoto({
  photo,
  label,
  color,
  onColor,
}: {
  photo: PagePhoto | undefined;
  label: string;
  color: string;
  onColor?: string;
}) {
  if (!photo) return <PhotoPlaceholder label={label} color={color} onColor={onColor} />;
  return (
    <img className="about-moment__photo" src={photo.imageUrl} alt={photo.alt} loading="lazy" />
  );
}

export default async function AboutMomentsSection() {
  const photos = await loadPhotos();
  const photo = (slot: PagePhotoSlot) => photos[slot];

  return (
    <Section id="journey" ariaLabelledBy="journey-title" className="about-moments">
      <div className="section__head">
        <p className="about-eyebrow">Our journey</p>
        <h2 className="display" id="journey-title">
          Key moments that define our journey
        </h2>
      </div>

      {/* 1. Engineering Ladies Day */}
      <article className="about-moment">
        <div className="about-moment__media">
          <MomentPhoto
            photo={photo("about-eld")}
            label="Engineering Ladies Day"
            color="var(--pink)"
            onColor="var(--paper)"
          />
          <span className="about-moment__badge" style={{ background: "var(--yellow)" }}>
            01
          </span>
        </div>
        <div className="about-moment__body">
          <h3 className="about-moment__title">
            Engineering Ladies Day <span>(ELD)</span>
          </h3>
          <p>
            A celebration of women in engineering, packed with inspiration, creativity and
            connection.
          </p>
          <ol className="about-dayflow">
            <li>
              <b>Morning</b>
              <p>
                Mentorship talks from trailblazing female engineers, sharing insights and guidance
                to inspire the next generation.
              </p>
            </li>
            <li>
              <b>Afternoon</b>
              <p>
                Interactive games and challenges that foster teamwork and creativity, hands-on
                design thinking workshops to solve real-world problems, spotlight booths showcasing
                innovative projects by women engineers, and dedicated networking spaces.
              </p>
            </li>
            <li>
              <b>Evening</b>
              <p>
                A special dinner/award night and movie night highlighting stories of women breaking
                barriers in STEM, with wellness breaks and an inspiring photo and art exhibit
                celebrating their achievements.
              </p>
            </li>
          </ol>
          <p className="about-moment__quote">
            More than an event: a movement to inspire, empower and celebrate women in engineering.
          </p>
        </div>
      </article>

      {/* 2. Pad outreach */}
      <article className="about-moment about-moment--flip">
        <div className="about-moment__media">
          <MomentPhoto
            photo={photo("about-outreach")}
            label="Secondary school pad outreach"
            color="var(--teal)"
          />
          <span
            className="about-moment__badge"
            style={{ background: "var(--pink)", color: "var(--paper)" }}
          >
            02
          </span>
        </div>
        <div className="about-moment__body">
          <h3 className="about-moment__title">Secondary school pad outreach</h3>
          <p>
            ELi proudly partnered with Sanitary Aid NG to promote menstrual hygiene and inspire
            young girls aspiring to study engineering at Eletu Odibo Senior High School.
          </p>
          <div className="about-stat">
            <span className="about-stat__number">100</span>
            <span>
              schoolgirls received menstrual products and empowering messages to encourage their
              dreams in STEM
            </span>
          </div>
          <p>
            This initiative reflects our commitment to breaking barriers, fostering education and
            uplifting communities. We are deeply grateful to everyone who supported this cause.
            Together, we can inspire the next generation of female leaders and changemakers.
          </p>
        </div>
      </article>

      {/* 3. Training and tech conference */}
      <article className="about-moment">
        <div className="about-moment__media">
          <MomentPhoto
            photo={photo("about-training")}
            label="Training and tech conference"
            color="var(--purple)"
            onColor="var(--paper)"
          />
          <span className="about-moment__badge" style={{ background: "var(--orange)" }}>
            03
          </span>
        </div>
        <div className="about-moment__body">
          <h3 className="about-moment__title">Training &amp; tech conference</h3>
          <p>
            Our commitment to empowering aspiring engineers continues. Our training sessions explore
            challenges in engineering and tech and the ways to overcome them.
          </p>
          <p>
            We&rsquo;ve partnered with organisations to provide even more resources, including
            training, courses, internships and scholarships, and collaborated with companies to
            offer hands-on experience and career advancement in the engineering industry.
          </p>
          <p className="about-moment__label">Partners &amp; collaborators include</p>
          <ul className="chips">
            <li className="chip" style={{ "--c": "var(--orange)" } as CSSProperties}>
              NexaScale
            </li>
            <li className="chip" style={{ "--c": "var(--teal)" } as CSSProperties}>
              AltSchool
            </li>
            <li className="chip" style={{ "--c": "var(--purple)" } as CSSProperties}>
              Lady Benz Auto Mechanic
            </li>
          </ul>
        </div>
      </article>

      <div className="about-moments__more">
        <Button variant="pink" href="/gallery">
          See more in our gallery
        </Button>
      </div>
    </Section>
  );
}
