import Link from "next/link";

// Only pages that are built. Resources and Sponsors come back here once those
// pages exist (see frontend/docs/decisions.md).
const FOOTER_LINKS = [
  { href: "/about", label: "About ELi" },
  { href: "/events", label: "Events" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/about#team", label: "Our community" },
  { href: "/updates", label: "Announcements" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

// Icon links, the same on every screen size. Each one's accessible name says
// what's posted there, not just the app's name.
const SOCIAL_LINKS = [
  {
    name: "Instagram",
    blurb: "Event photos and behind the scenes",
    href: "https://www.instagram.com/eliunilag",
    icon: "/assets/img/icon-instagram.svg",
  },
  {
    name: "TikTok",
    blurb: "Quick clips and campus moments",
    href: "https://www.tiktok.com/@eliunilag",
    icon: "/assets/img/icon-tiktok.svg",
  },
  {
    name: "X",
    blurb: "News and reminders as they happen",
    href: "https://x.com/eliunilag",
    icon: "/assets/img/icon-x.svg",
  },
  {
    name: "LinkedIn",
    blurb: "Opportunities, partners and milestones",
    href: "https://www.linkedin.com/company/engineering-ladies-initiative/",
    icon: "/assets/img/icon-linkedin.svg",
  },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__brand">
        <Link href="/#top" aria-label="Engineering Ladies Initiative, home">
          <img
            src="/assets/img/logo-horizontal.svg"
            alt="Engineering Ladies Initiative"
            width={220}
            height={74}
          />
        </Link>
        <p className="footer__motto">For the girls, by the girls, with the girls.</p>
        <Link className="footer__join" href="/#join">
          Join the community <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <nav className="footer__nav" aria-label="Footer">
        {FOOTER_LINKS.map((link) => (
          <Link href={link.href} key={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="footer__bottom">
        <nav className="footer__socials" aria-label="ELi on social media">
          <span className="footer__socials-title" aria-hidden="true">
            Say hi
            <span className="footer__socials-arrow">→</span>
          </span>
          {SOCIAL_LINKS.map((social) => (
            <a
              className="footer__social"
              href={social.href}
              key={social.name}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.name}: ${social.blurb.toLowerCase()} (opens in a new tab)`}
              title={social.name}
            >
              <img className="footer__social-icon" src={social.icon} alt="" />
            </a>
          ))}
        </nav>
        <p className="footer__small">© 2026 Engineering Ladies Initiative</p>
      </div>
    </footer>
  );
}
