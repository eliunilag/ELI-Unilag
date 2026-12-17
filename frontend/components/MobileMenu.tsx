import { forwardRef } from "react";
import Link from "next/link";
import Button from "./Button";

type MobileMenuProps = {
  id: string;
  open: boolean;
  onNavigate: () => void;
};

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/gallery", label: "Gallery" },
  { href: "/resources", label: "Resources" },
  { href: "/team", label: "Our community" },
  { href: "/updates", label: "Announcements" },
  { href: "/contact", label: "Contact" },
];

const MobileMenu = forwardRef<HTMLDivElement, MobileMenuProps>(function MobileMenu(
  { id, open, onNavigate },
  ref,
) {
  if (!open) return null;

  return (
    <div id={id} ref={ref} className="mobile-menu__panel">
      <nav className="mobile-menu__links" aria-label="Main">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} onClick={onNavigate}>
            {link.label}
          </Link>
        ))}
      </nav>
      <Button variant="pink" className="mobile-menu__cta" href="/#join" onClick={onNavigate}>
        Join the community
      </Button>
    </div>
  );
});

export default MobileMenu;
