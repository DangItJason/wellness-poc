import { BRAND, MEMBER_PROFILE } from "./config.ts";
import { articles } from "./data/articles.ts";
import { services } from "./data/results.ts";

export function metadataForPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const pages: Record<string, { title: string; description: string }> = {
    "/": {
      title: "Blood biomarkers, fitness, and body composition",
      description:
        "Understand blood biomarkers, VO₂ max, and DEXA body composition. Read assessment guides, explore result trends, and browse exercise, nutrition, and recovery articles.",
    },
    "/learn": {
      title: "Exercise, nutrition, and biomarker guides",
      description:
        "Articles on exercise, nutrition, sleep, blood biomarkers, and body composition. Browse by topic, search, and save articles to read later.",
    },
    "/assessments": {
      title: "Blood tests, VO₂ max, and DEXA scan guides",
      description:
        "Learn what blood tests, VO₂ max, and a DEXA scan measure, understand their limits, and explore sample reports with clear explanations.",
    },
    "/my-health": {
      title: `${MEMBER_PROFILE.name} | My Health`,
      description: `Explore ${MEMBER_PROFILE.name}’s member profile, assessment results, and health history. Jane is a fictional member with illustrative results.`,
    },
    "/primary-care": {
      title: "Membership and the direct primary care directory approach",
      description:
        `Understand ${BRAND}’s DPC-style directory approach, direct primary care memberships, practice fees, included services, and access to care.`,
    },
  };
  if (pages[path]) return pages[path];
  const article = articles.find((a) => path === `/learn/${a.slug}`);
  if (article)
    return {
      title: article.title,
      description: article.excerpt || article.deck,
    };
  const service = services.find(
    (s) => path === `/assessments/${s.id}` || path === `/my-health/${s.id}`,
  );
  if (service)
    return path.startsWith("/my-health/")
      ? {
          title: `${MEMBER_PROFILE.name} | ${service.name} results`,
          description: `Review ${MEMBER_PROFILE.name}’s ${service.name.toLowerCase()} report and compare results over time. This fictional member profile uses illustrative data.`,
        }
      : {
          title: `${service.name}: what it measures`,
          description:
            service.description +
            " Read the assessment method and interpretation limits.",
        };
  return {
    title: "Page not found",
    description:
      "This page could not be found. Browse health and well-being articles or return to the homepage.",
  };
}
