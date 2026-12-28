import {
  ageAt,
  dates,
  initialProfile,
  measures,
  type Kind,
  type Measure,
} from "../v2/model.ts";

type Visit = { title: string; note: string };

export type Story = {
  id: string;
  name: string;
  birthdate: string;
  title: string;
  emphasis: string;
  intro: string;
  photo: string;
  alt: string;
  marker: Measure;
  reportLabel: string;
  visits: [Visit, Visit, Visit];
};

// Only Jo Ann has a complete sample profile. The other stories each have
// one fictional measurement series, with the same method and units as the guide.
function sample(id: string, values?: [number, number, number]): Measure {
  const marker = measures.find((m) => m.id === id)!;
  return values ? { ...marker, values } : marker;
}

const ldl = sample("ldl");
const age = ageAt(initialProfile.birthdate, dates.at(-1)!)!;

export const stories: Story[] = [
  {
    id: "jo-ann",
    name: initialProfile.name,
    birthdate: initialProfile.birthdate,
    title: "Still hiking",
    emphasis: "at 80.",
    intro: `Jo Ann is ${age}. She wants at least ${80 - age} more summers on this trail. High cholesterol often has no symptoms, so she and her direct primary care doctor track her LDL together.`,
    photo: "ridgeline.webp",
    alt: "A hiker pauses on a sunlit ridge above a Vermont lake",
    marker: ldl,
    reportLabel: "View blood panel",
    visits: [
      {
        title: "A starting point",
        note: "Jo Ann brings a blood panel from her previous practice. Her new doctor asks which part of her week she’d most like to keep at 80. “Saturday hikes with my sister.”",
      },
      {
        title: "Six months in",
        note: "Her doctor opens with a familiar question. “How’s that last climb?” They compare her first Panacea panel with December’s results and talk about her new morning walks.",
      },
      {
        title: "A year together",
        note: `Jo Ann’s LDL is down ${ldl.values[0] - ldl.values.at(-1)!} ${ldl.unit} in a year. She and her doctor review her blood pressure and family history, then decide when to check again.`,
      },
    ],
  },
  {
    id: "minh",
    name: "Minh",
    birthdate: "1982-04-22",
    title: "Side by",
    emphasis: "side.",
    intro:
      "Minh, 44, wants to ride 50 miles with his older brother. His doctor knows the hill that always splits them up. It’s the first thing she asks about after each fitness test.",
    photo: "story-minh.webp",
    alt: "Minh rides a road bike along the coast at sunrise",
    marker: sample("vo2", [34.2, 36.1, 38.4]),
    reportLabel: "View VO₂ test",
    visits: [
      {
        title: "The hill on Route 7",
        note: "Minh brings his first treadmill test and a map. His doctor asks where he loses sight of his brother. He circles a bend halfway up the hill.",
      },
      {
        title: "Past the bend",
        note: "They compare his VO₂peak on two treadmill tests. Then his doctor pulls out the map. This time, Minh moves the circle all the way to the orchard.",
      },
      {
        title: "Fifty miles later",
        note: "“Where did you lose him?” she asks. Minh grins. They rode the whole way together. They look over his third test and talk about how he felt the next morning.",
      },
    ],
  },
  {
    id: "renee",
    name: "Renée",
    birthdate: "1967-06-20",
    title: "One more",
    emphasis: "dance.",
    intro:
      "Renée, 59, wants to dance until the lights come on at her son’s wedding. Since her mother had diabetes, she’s asked her doctor to go over each blood sugar result with her.",
    photo: "story-renee.webp",
    alt: "Renée laughs with her son as they practice their dance on the porch",
    marker: sample("glucose", [94, 101, 97]),
    reportLabel: "View glucose result",
    visits: [
      {
        title: "Before the numbers",
        note: "Renée usually leaves lab reports unopened. When her doctor asks why, she tells him about caring for her mother. They agree to read the next one together.",
      },
      {
        title: "A question out loud",
        note: "Her fasting glucose is up. “Does this mean I have diabetes?” Her doctor explains why one reading can’t answer that. Together they decide what to check next.",
      },
      {
        title: "She opens it first",
        note: "This time Renée brings two questions about her family history and a video. Her doctor gets to see the very last dance of the night.",
      },
    ],
  },
  {
    id: "daniel",
    name: "Daniel",
    birthdate: "1957-02-15",
    title: "His own",
    emphasis: "harvest.",
    intro:
      "Daniel, 69, grows tomatoes for the whole block. He wants to keep carrying the crates himself. Alongside his DEXA scans, his doctor keeps a list of jobs in the garden.",
    photo: "story-daniel.webp",
    alt: "Daniel carries a wooden crate of ripe tomatoes through his garden",
    marker: sample("lean", [52.2, 51.6, 52.1]),
    reportLabel: "View DEXA result",
    visits: [
      {
        title: "A list in the margins",
        note: "Daniel asks if his first scan can tell him how strong he is. His doctor explains what lean mass measures, then writes down three jobs. Digging, staking and lifting.",
      },
      {
        title: "At ground level",
        note: "They go down the list. Staking is easy. Getting a full crate off the ground is harder. His doctor asks Daniel to show her how he lifts it.",
      },
      {
        title: "A shorter lift",
        note: "His lean mass is close to where it started. What’s changed? Daniel built a waist-high potting bench. He tells his doctor he packed every crate there this summer.",
      },
    ],
  },
];

export function storyExcerpt(id: string | null, kind: Kind) {
  return stories.find(
    (story) =>
      story.id === id && story.id !== "jo-ann" && story.marker.kind === kind,
  );
}

export function visitReport(story: Story, date: string) {
  const { kind, id } = story.marker;
  const query = new URLSearchParams({ date, metric: id, from: "prevention" });
  if (story.id !== "jo-ann") query.set("story", story.id);
  return `/v3/my-health/${kind}?${query}#${id}-trend`;
}
