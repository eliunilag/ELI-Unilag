import Link from "next/link";
import Section from "./Section";

const DESTINATIONS = [
  {
    title: "Gallery",
    description: "See the people, projects and moments behind ELi.",
    href: "/gallery",
    linkLabel: "Visit the gallery",
    color: "pink",
  },
  {
    title: "Events",
    description: "Find upcoming activities and look back at past gatherings.",
    href: "/events",
    linkLabel: "See events",
    color: "purple",
  },
  {
    title: "Opportunities",
    description: "Explore internships, scholarships, competitions and more.",
    href: "/opportunities",
    linkLabel: "Browse opportunities",
    color: "teal",
  },
  {
    title: "Our community",
    description: "Meet the executives and team leads who make ELi happen.",
    href: "/team",
    linkLabel: "Meet the team",
    color: "orange",
  },
];

export default function HomeHubSection() {
  return (
    <Section id="about" ariaLabelledBy="hub-title" className="hub">
      <div className="section__head">
        <h2 className="display" id="hub-title">
          Find your next step
        </h2>
        <p className="section__lede">
          Get to know ELi and its team, find an event, or explore an opportunity for your next move.
        </p>
      </div>

      <nav className="hub__destinations" aria-label="Explore ELi">
        {DESTINATIONS.map((destination) => (
          <Link
            className={`hub__destination hub__destination--${destination.color}`}
            href={destination.href}
            key={destination.title}
          >
            <span className="hub__destination-title">{destination.title}</span>
            <span className="hub__destination-description">{destination.description}</span>
            <span className="hub__destination-link">
              {destination.linkLabel} <span aria-hidden="true">↗</span>
            </span>
          </Link>
        ))}
      </nav>

      <nav className="hub__more" aria-label="More about ELi">
        <p className="hub__welcome" id="departments">
          Women from every engineering department are welcome in ELi.
        </p>
        <Link id="teams" href="/team">
          Meet the team <span aria-hidden="true">↗</span>
        </Link>
        <Link href="/about">
          About ELi <span aria-hidden="true">↗</span>
        </Link>
        <Link href="/updates">
          Announcements <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </Section>
  );
}
