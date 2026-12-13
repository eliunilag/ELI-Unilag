import type { Metadata } from "next";
import Section from "@/components/Section";
import ContactIntro from "@/components/ContactIntro";
import ContactFormCard from "@/components/ContactFormCard";
import ContactOtherWays from "@/components/ContactOtherWays";
import "@/styles/contact.css";

export const metadata: Metadata = { title: "Contact — ELi" };

export default function ContactPage() {
  return (
    <div className="contact-page">
      <Section id="contact-hero" ariaLabelledBy="contact-hero-heading">
        <div className="cp-hero">
          <ContactIntro />
          <ContactFormCard />
        </div>
      </Section>
      <Section id="contact-other-ways" ariaLabelledBy="contact-other-ways-heading">
        <ContactOtherWays />
      </Section>
    </div>
  );
}
