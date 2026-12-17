import type { TagColor, TeamGroup } from "@/types/content";

// The About page's leadership tags as they were before the dashboard managed
// them (the same list backend/drizzle/0002_seed_team.sql pre-fills). The page
// falls back to this if the API can't be reached, so it never shows empty.

export const TAG_COLORS: { value: TagColor; label: string }[] = [
  { value: "pink", label: "Pink" },
  { value: "purple", label: "Purple" },
  { value: "teal", label: "Teal" },
  { value: "yellow", label: "Yellow" },
  { value: "orange", label: "Orange" },
  { value: "peri", label: "Periwinkle" },
];

/** Strip colour and the text colour that reads on it (dark colours take paper text). */
export function tagColors(color: TagColor): { color: string; onColor?: string } {
  const dark = color === "pink" || color === "purple";
  return { color: `var(--${color})`, onColor: dark ? "var(--paper)" : undefined };
}

type Seed = [label: string, color: TagColor, people: [name: string, role?: string][]];

const EXECUTIVES: Seed[] = [
  ["Chairperson", "pink", [["Augusta Obi"]]],
  ["Vice Chair, Engagement", "purple", [["Ramat Alabi"]]],
  ["Vice Chair, Communications", "teal", [["Tahir Sofiat"]]],
];

const TEAMS: Seed[] = [
  [
    "Operations",
    "peri",
    [
      ["Victory Abiodun-Omoniyi", "Lead"],
      ["Testimony Adeniyi", "Deputy"],
    ],
  ],
  [
    "Quality Control",
    "purple",
    [
      ["Munachi Ezeani", "Lead"],
      ["Oloko Khadijat Busayo", "Deputy"],
    ],
  ],
  [
    "Training",
    "orange",
    [
      ["Naomi Bright-Oridami", "Lead"],
      ["Akpojotor Franca Oghenetejiri", "Deputy"],
    ],
  ],
  ["Sponsorship", "purple", [["Eboseremen Olivia", "Lead"]]],
  [
    "External Relations",
    "teal",
    [
      ["Moyofade Okeowo", "Lead"],
      ["Zainab Adebayo", "Deputy"],
    ],
  ],
  [
    "Design",
    "pink",
    [
      ["Ayo-Vaughan Omotola", "Lead"],
      ["Ibukun Olayode", "Deputy"],
    ],
  ],
  [
    "Content",
    "pink",
    [
      ["Obayemi Darasimi Jessie", "Lead"],
      ["Mercy Emmanuel Ugheoke", "Deputy"],
    ],
  ],
  [
    "Marketing",
    "teal",
    [
      ["Chisom Grace Nwosu", "Lead"],
      ["Oluwaloseyi Farinde", "Deputy"],
    ],
  ],
  [
    "Logistics",
    "yellow",
    [
      ["Akintibu Bisola", "Lead"],
      ["Oluwalola Esther", "Deputy"],
    ],
  ],
  [
    "Web Development",
    "yellow",
    [
      ["Peace (Ella) Udotong", "Lead"],
      ["Katrina Emegbagha", "Deputy"],
    ],
  ],
];

const toGroups = (kind: TeamGroup["kind"], seeds: Seed[]): TeamGroup[] =>
  seeds.map(([label, color, people], i) => ({
    id: `fallback-${kind}-${i}`,
    kind,
    label,
    color,
    members: people.map(([name, role], j) => ({
      id: `fallback-${kind}-${i}-${j}`,
      name,
      role: role ?? null,
      imageUrl: null,
    })),
  }));

export const FALLBACK_TEAM: TeamGroup[] = [
  ...toGroups("executive", EXECUTIVES),
  ...toGroups("team", TEAMS),
];
