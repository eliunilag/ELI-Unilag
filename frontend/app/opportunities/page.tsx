import type { Metadata } from "next";
import Section from "@/components/Section";
import OpportunitiesList from "@/components/OpportunitiesList";
import { getOpportunities } from "@/api/client";
import "@/styles/listings.css";

export const metadata: Metadata = { title: "Opportunities — ELi" };

// Published from the admin dashboard; refreshed at most a minute later.
export const revalidate = 60;

export default async function OpportunitiesPage() {
  const items = await getOpportunities();
  return (
    <Section id="opportunities" ariaLabelledBy="opportunities-title">
      <div className="section__head">
        <h1 className="display" id="opportunities-title">
          Opportunities
        </h1>
        <p className="section__lede">
          Internships, scholarships, competitions and programmes the ELi team has found for members.
        </p>
      </div>
      <OpportunitiesList items={items} />
    </Section>
  );
}
