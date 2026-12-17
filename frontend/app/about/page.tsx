import type { Metadata } from "next";
import AboutHero from "@/components/AboutHero";
import AboutWhoSection from "@/components/AboutWhoSection";
import AboutMissionSection from "@/components/AboutMissionSection";
import AboutVisionSection from "@/components/AboutVisionSection";
import AboutWhatWeDoSection from "@/components/AboutWhatWeDoSection";
import AboutValuesSection from "@/components/AboutValuesSection";
import AboutMomentsSection from "@/components/AboutMomentsSection";
import JoinSection from "@/components/JoinSection";
import "@/styles/about.css";

export const metadata: Metadata = {
  title: "About — ELi",
  description:
    "ELi empowers women in engineering and STEM at the University of Lagos through education, mentorship and skill-building.",
};

export default function AboutPage() {
  return (
    <div className="about-page">
      <AboutHero />
      <AboutWhoSection />
      <AboutMissionSection />
      <AboutVisionSection />
      <AboutWhatWeDoSection />
      <AboutValuesSection />
      <AboutMomentsSection />
      <JoinSection />
    </div>
  );
}
