import { biomarkerLabels } from "./labels.ts";
import { foods, providerRecords } from "./profiles.ts";
import { movementResources } from "./movement.ts";
import { testingResources } from "./testing.ts";
export type StackCategory =
  "care" | "food" | "movement" | "measurements" | "supplements" | "learning";
export const stackCategories: {
  id: StackCategory;
  name: string;
  short: string;
  line: string;
  unit: string;
}[] = [
  {
    id: "care",
    name: "People who care for you",
    short: "Your care",
    line: "Familiar people. Clear next steps.",
    unit: "care options",
  },
  {
    id: "movement",
    name: "Ways you move & recover",
    short: "Your movement",
    line: "Strength, stillness, and time outside.",
    unit: "places",
  },
  {
    id: "food",
    name: "Food that fits your life",
    short: "Your food",
    line: "Good meals and the people behind them.",
    unit: "kitchens",
  },
  {
    id: "supplements",
    name: "Supplements & medicine notes",
    short: "Your daily notes",
    line: "Keep the details together, in your own words.",
    unit: "references",
  },
  {
    id: "measurements",
    name: "Measurements you follow",
    short: "Your biomarkers",
    line: "Context for your conversations.",
    unit: "assessments",
  },
  {
    id: "learning",
    name: "Ideas you are putting into practice",
    short: "Your learning",
    line: "A little understanding for everyday life.",
    unit: "guides",
  },
];
export type StackResource = {
  id: string;
  category: StackCategory;
  name: string;
  subtitle: string;
  description: string;
  route: string;
  detail: string;
  routine: string;
  image?: string;
  place?: string;
  time?: string;
  x?: number;
  y?: number;
};
export const stackResources: StackResource[] = [
  ...providerRecords.map((r, i) => ({
    id: "care:" + r.id,
    category: "care" as const,
    name: r.name,
    subtitle: r.role,
    description: r.services,
    route: "/find-care/" + r.id,
    detail: r.practice + " · " + r.place + " · " + r.format,
    routine:
      r.type === "Physical therapy"
        ? "Support for movement and everyday confidence"
        : "Primary care, preventive conversations, and review of results",
    place: r.neighborhood,
    time: [8, 12, 5, 9][i] + " min",
    x: [32, 24, 68, 77][i],
    y: [27, 65, 27, 59][i],
  })),
  ...foods.map((r, i) => ({
    id: "food:" + r.id,
    category: "food" as const,
    name: r.name,
    subtitle: r.category,
    description: r.summary,
    route: "/resources/food/" + r.id,
    detail: r.delivery + " · " + r.place,
    routine:
      r.id === "everyday-kitchen"
        ? "Dinners for the full weeks; an easy breakfast for tomorrow"
        : r.id === "intervale-market"
          ? "Seasonal produce and something fresh for lunch"
          : "Pantry refills and a good lunch along the way",
    image: r.image,
    place: r.neighborhood,
    time: r.delivery === "Delivery" ? "To your door" : [10, 12, 7][i] + " min",
    x: [27, 68, 79][i],
    y: [42, 72, 44][i],
  })),
  ...movementResources.map((r, i) => ({
    id: "movement:" + r.id,
    category: "movement" as const,
    name: r.name,
    subtitle: r.category,
    description: r.summary,
    route: "/resources/movement/" + r.id,
    detail: r.format + " · " + r.place,
    routine:
      r.id === "north-shore-strength"
        ? "Strength practice · two mornings a week"
        : r.id === "the-slow-room"
          ? "Gentle mobility · one quieter evening a week"
          : "A weekend walk, with a little company",
    image: r.image,
    place: r.place + ", Vermont",
    time: [10, 6, 14][i] + " min",
    x: [29, 73, 43][i],
    y: [61, 47, 77][i],
  })),
  ...testingResources.map((r) => ({
    id: "testing:" + r.id,
    category: "measurements" as const,
    name: r.name,
    subtitle: r.category,
    description: r.summary,
    route: "/resources/testing?assessment=" + r.type,
    detail: r.place + " · " + r.format,
    routine: "Saved testing option · discuss timing before booking",
  })),
  {
    id: "measurements:blood",
    category: "measurements",
    name: biomarkerLabels["blood-tests"],
    subtitle: "Your blood-test report",
    description:
      "Lipids and glucose-related measurements, with dates, methods, and useful context.",
    route: "/my-health/blood-tests",
    detail: "Six measurements · latest report in Your Biomarkers",
    routine: "Bring the full report to the next care conversation",
  },
  {
    id: "measurements:dxa",
    category: "measurements",
    name: biomarkerLabels.dexa,
    subtitle: "Body composition and bone density",
    description:
      "Lean soft tissue, body-fat percentage, and site-specific lumbar spine findings.",
    route: "/my-health/dexa",
    detail: "Five measurements · composition and spine density kept distinct",
    routine: "Keep the report and questions together",
  },
  {
    id: "measurements:fitness",
    category: "measurements",
    name: biomarkerLabels["vo2-max"],
    subtitle: "Measured treadmill VO₂peak",
    description:
      "Exercise-test results with the original method and a comparable history.",
    route: "/my-health/vo2-max",
    detail: "Measured CPET · not a wearable estimate",
    routine: "Follow the trend alongside how everyday activity feels",
  },
  {
    id: "supplements:vitamin-d",
    category: "supplements",
    name: "Vitamin D",
    subtitle: "Saved ingredient reference",
    description:
      "A place to keep your reason for taking it, dose, timing, and questions for a clinician or pharmacist.",
    route: "/resources/supplements/vitamin-d",
    detail: "Dose and timing not entered",
    routine: "Add your own notes; this page does not set a dose",
  },
  {
    id: "supplements:creatine",
    category: "supplements",
    name: "Creatine",
    subtitle: "Saved ingredient reference",
    description:
      "Keep the product, formulation, and questions you want to discuss in one place.",
    route: "/resources/supplements/creatine",
    detail: "No product or routine entered",
    routine: "An ingredient reference, with room for your own notes",
  },
  {
    id: "learning:strength",
    category: "learning",
    name: "Strength for the things you do every day",
    subtitle: "A practical guide",
    description:
      "Connect the purpose of strength training with the ordinary things you want to keep doing.",
    route: "/learn/mens-et-motus",
    detail: "Health Library · strength & mobility",
    routine: "Keep one everyday goal in mind during practice",
  },
  {
    id: "learning:sleep",
    category: "learning",
    name: "What an evening routine can do for sleep",
    subtitle: "A practical guide",
    description:
      "Understand what a bedtime routine can change and when a sleep question deserves more attention.",
    route: "/learn/tempus-leniter",
    detail: "Health Library · sleep & rest",
    routine: "Make a little room for a calmer evening",
  },
];
export const initialStack = [
  "care:mira-chen",
  "care:elena-rivera",
  "food:everyday-kitchen",
  "movement:north-shore-strength",
  "movement:the-slow-room",
  "measurements:blood",
  "measurements:dxa",
  "measurements:fitness",
  "supplements:vitamin-d",
  "learning:strength",
  "learning:sleep",
];
