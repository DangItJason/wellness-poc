import editorialPosts from "./editorial-posts.json" with { type: "json" };

export const topics = [
  "Healthy living",
  "Biomarkers",
  "Fitness",
  "Recovery",
  "Longevity",
];
export type Block = {
  type:
    | "h2"
    | "h3"
    | "paragraph"
    | "quote"
    | "callout"
    | "list"
    | "image"
    | "table";
  text?: string;
  id?: string;
  items?: string[];
  image?: string;
  alt?: string;
  rows?: string[][];
  links?: { label: string; href: string }[];
};
export type Article = {
  id: string;
  slug: string;
  title: string;
  deck: string;
  excerpt?: string;
  learningOutcome?: string;
  author?: string;
  sourceChecked?: string;
  clinicalReview?: string;
  status?: "educational";
  assessmentInvitation?: boolean;
  category: string;
  tags: string[];
  date: string;
  image: string;
  alt: string;
  blocks: Block[];
  words: number;
  minutes: number;
  related: string[];
  length: "short" | "standard" | "long";
};
const seeds = [
  [
    "lorem-vitae",
    "Healthy living",
    "walking",
    "Two hikers walking on a mountain trail",
  ],
  [
    "tempus-leniter",
    "Recovery",
    "recovery",
    "A person seated in meditation in warm natural light",
  ],
  [
    "inter-omnia",
    "Biomarkers",
    "food",
    "A plate of leafy greens, avocado, and pomegranate seeds",
  ],
  [
    "parva-initia",
    "Fitness",
    "running",
    "A runner climbing a flight of concrete stairs",
  ],
  [
    "vita-per-annos",
    "Longevity",
    "nature",
    "Sunlight filtering through a green forest",
  ],
  [
    "mens-et-motus",
    "Fitness",
    "strength",
    "A person lifting a barbell in a gym",
  ],
  [
    "quotidie-bene",
    "Healthy living",
    "food",
    "A fresh salad with avocado and pomegranate seeds",
  ],
  [
    "quietis-spatium",
    "Recovery",
    "nature",
    "A tranquil sunlit forest",
  ],
  [
    "numeri-narrant",
    "Biomarkers",
    "conversation",
    "Two adults in conversation at a sunlit table",
  ],
  [
    "ars-vivendi",
    "Longevity",
    "walking",
    "Hikers following a path through the mountains",
  ],
  [
    "novum-iter",
    "Healthy living",
    "recovery",
    "A person meditating with eyes closed",
  ],
  [
    "in-aequilibrio",
    "Fitness",
    "running",
    "A close view of a runner ascending stairs",
  ],
];
export const articles: Article[] = seeds.map(([slug, category, image, alt], i) => {
  const post = editorialPosts.find(post => post.slug === slug);
  if (!post) throw new Error(`Missing educational article: ${slug}`);
  const blocks = post.blocks as Block[];
  const words = blocks.flatMap(block => [block.text || "", ...(block.items || []), ...(block.rows || []).flat(), ...(block.links || []).map(link => link.label)]).join(" ").trim().split(/\s+/).length;
  return {
    id: `article-${i}`, image, alt, ...post, category,
    blocks, words, minutes: Math.ceil(words / 220), status: "educational",
    tags: [category, ...post.title.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/)],
    length: words < 600 ? "short" : words < 1000 ? "standard" : "long",
  } as Article;
});
