import type { Metadata } from "next";
import OurCommunitySection from "@/components/OurCommunitySection";
import VolunteerCallSection from "@/components/VolunteerCallSection";
import JoinSection from "@/components/JoinSection";
import "@/styles/about.css";

export const metadata: Metadata = {
  title: "Our community — ELi",
  description: "Meet the executives and team leads who run ELi at the University of Lagos.",
};

// The team tags were on the About page; their styles stay in about.css, so the
// page reuses its .about-page wrapper rather than duplicating them.
export default function TeamPage() {
  return (
    <div className="about-page">
      <OurCommunitySection />
      <VolunteerCallSection />
      <JoinSection />
    </div>
  );
}
