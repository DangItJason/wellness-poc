import { articles } from "./data/articles.ts";
import { services } from "./data/results.ts";

export function metadataForPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const pages: Record<string, { title: string; description: string }> = {
    "/": { title: "Healthy aging, on your terms", description: "Practical education for adults who want to stay active and independent. Explore healthy-aging guides, fictional reports, and our proposed membership." },
    "/learn": { title: "Healthy-aging guides", description: "Free, sourced articles about movement, food, recovery, and health measurements. Find useful explanations and practical questions for your next step." },
    "/assessments": { title: "Understand health assessments", description: "Learn what blood tests, VO₂ max, and a DEXA scan measure, understand their limits, and explore fictional reports. Testing is not offered here." },
    "/my-health": { title: "Sample health results", description: "Explore fictional blood-test, VO₂ max, and DEXA scan histories. Compare sample dates and measurements; these are not personal records or clinical guidance." },
    "/primary-care": { title: "Explore proposed membership", description: "Learn about our proposed approach to ongoing support and a continuing care relationship. Membership, appointments, and care are not available in this preview." },
  };
  if (pages[path]) return pages[path];
  const article = articles.find(a => path === `/learn/${a.slug}`);
  if (article) return { title: article.title, description: article.excerpt || article.deck };
  const service = services.find(s => path === `/assessments/${s.id}` || path === `/my-health/${s.id}`);
  if (service) return path.startsWith("/my-health/")
    ? { title: `${service.name} sample results`, description: `Explore a fictional ${service.name.toLowerCase()} report, select sample dates, and compare measurements. No clinical interpretation or personal health records.` }
    : { title: `${service.name}: what it measures`, description: service.description + " Read the limits and explore a fictional report. Testing is not available in this preview." };
  return { title: "Page not found", description: "This page could not be found. Browse healthy-aging articles or return to the homepage." };
}
