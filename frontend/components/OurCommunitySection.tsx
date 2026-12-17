import Section from "./Section";
import LeadershipTag from "./LeadershipTag";
import { getTeam } from "@/api/client";
import { FALLBACK_TEAM, tagColors } from "@/lib/team";
import type { TeamGroup } from "@/types/content";

// The Our community page (/team): the executive and team tags. Names and photos
// are managed in the dashboard (/admin/team). If the API can't be reached, the
// page shows the built-in list instead of an empty section.
async function loadTeam(): Promise<TeamGroup[]> {
  try {
    const groups = await getTeam();
    if (groups.length > 0) return groups;
  } catch (error) {
    console.error("[about] Couldn't load the team:", error);
  }
  return FALLBACK_TEAM;
}

export default async function OurCommunitySection() {
  const groups = await loadTeam();
  const executives = groups.filter((g) => g.kind === "executive");
  const teams = groups.filter((g) => g.kind === "team");

  return (
    <Section id="team" ariaLabelledBy="team-title" className="about-team">
      <div className="section__head">
        <p className="about-eyebrow">Our community</p>
        <h1 className="display" id="team-title">
          Passionate, driven and committed
        </h1>
        <p className="section__lede">
          Meet the executives and team leads who run ELi. Tap a photo to switch who&rsquo;s in
          front, or turn a tag over to see everyone&rsquo;s names.
        </p>
      </div>

      {executives.length > 0 && (
        <ul className="about-team__execs">
          {executives.map((group) => (
            <LeadershipTag
              key={group.id}
              size="lg"
              label={group.label}
              {...tagColors(group.color)}
              people={group.members}
            />
          ))}
        </ul>
      )}

      {teams.length > 0 && (
        <>
          <h3 className="about-team__subtitle">Our teams</h3>
          <ul className="tags about-team__teams">
            {teams.map((group) => (
              <LeadershipTag
                key={group.id}
                label={group.label}
                {...tagColors(group.color)}
                people={group.members}
              />
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
