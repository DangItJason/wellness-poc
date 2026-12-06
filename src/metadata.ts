import { MEMBER_PROFILE } from "./config.ts";
import { articles } from "./data/articles.ts";
import { services } from "./data/results.ts";

export function metadataForPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const pages: Record<string, { title: string; description: string }> = {
    "/": { title: "Health for the life you live", description: "Practical education for movement, recovery, and everyday health. Explore sourced guides, understand health assessments, and discover our approach to membership." },
    "/learn": { title: "Guides to everyday health", description: "Free, sourced articles about movement, food, recovery, and health measurements. Find useful explanations and practical questions for your next step." },
    "/assessments": { title: "Understand health assessments", description: "Learn what blood tests, VO₂ max, and a DEXA scan measure, understand their limits, and explore sample reports with clear explanations." },
    "/my-health": { title: `${MEMBER_PROFILE.name} | My Health`, description: `Explore ${MEMBER_PROFILE.name}’s member profile, assessment results, and health history. Jane is a fictional member with illustrative results.` },
    "/primary-care": { title: "Membership for your well-being", description: "Explore our approach to membership: everyday well-being, useful health information, and the priorities that matter to you as life changes." },
  };
  if (pages[path]) return pages[path];
  const article = articles.find(a => path === `/learn/${a.slug}`);
  if (article) return { title: article.title, description: article.excerpt || article.deck };
  const service = services.find(s => path === `/assessments/${s.id}` || path === `/my-health/${s.id}`);
  if (service) return path.startsWith("/my-health/")
    ? { title: `${MEMBER_PROFILE.name} | ${service.name} results`, description: `Review ${MEMBER_PROFILE.name}’s ${service.name.toLowerCase()} report and compare results over time. This fictional member profile uses illustrative data.` }
    : { title: `${service.name}: what it measures`, description: service.description + " Understand the limits and explore an illustrative report." };
  return { title: "Page not found", description: "This page could not be found. Browse health and well-being articles or return to the homepage." };
}
