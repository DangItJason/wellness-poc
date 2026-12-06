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
const paragraphs = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed vitae justo in sapien fermentum varius. Curabitur at nisl vel erat finibus interdum. Mauris euismod, lacus a tincidunt viverra, neque purus pretium arcu, sed posuere tellus lorem vel erat. Praesent elementum risus sit amet ipsum facilisis, in volutpat libero interdum. Aenean eu velit quis sapien dignissim consequat. Integer faucibus sem vitae augue cursus, ut posuere augue molestie.",
  "Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Donec vel arcu vitae lectus malesuada porttitor. Aliquam erat volutpat. Fusce non massa sed felis commodo consequat. Duis tincidunt leo sed justo vestibulum, eget ornare ligula efficitur. Nulla facilisi. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae. Sed consequat nunc a lectus sodales, vitae mattis ipsum posuere.",
  "Aliquam sollicitudin tortor ut metus porttitor, vitae luctus mauris consequat. Etiam vel magna nec est dictum aliquet. In hac habitasse platea dictumst. Morbi posuere ante id risus pellentesque, sed convallis augue posuere. Cras interdum magna vitae urna posuere elementum. Suspendisse quis erat blandit, aliquet tortor sed, finibus nisl. Nunc viverra dapibus lectus, sit amet malesuada arcu condimentum et. Nam dignissim urna vel nunc rhoncus pharetra.",
  "Mauris tempor leo sed tellus bibendum, nec dictum erat pretium. Vivamus vitae sem id neque aliquet tincidunt. Proin ut orci sed tellus ullamcorper accumsan. Quisque mollis enim id mauris consequat, in facilisis est feugiat. Etiam porta dui nec justo elementum, at feugiat erat aliquet. Nulla non nisi ac lorem posuere tempus. Aenean tincidunt urna vitae erat viverra, quis faucibus lacus sollicitudin. Sed interdum vitae neque sed volutpat.",
  "Fusce scelerisque neque sit amet nunc pellentesque, vel vulputate est facilisis. Ut blandit libero vitae nisl faucibus posuere. Donec vitae leo sit amet lacus volutpat varius. Duis euismod sem ac nisi volutpat, a cursus neque scelerisque. Nam vitae ligula et erat feugiat elementum. Sed eu nunc vitae felis pretium eleifend. Praesent vel massa ac mi consequat viverra. Suspendisse potenti. Integer posuere mollis magna, sed congue erat.",
];
const seeds = [
  [
    "lorem-vitae",
    "Lorem vitae, in motu.",
    "Healthy living",
    "walking",
    "Two hikers walking on a mountain trail",
  ],
  [
    "tempus-leniter",
    "Tempus leniter, viverra melius.",
    "Recovery",
    "recovery",
    "A person seated in meditation in warm natural light",
  ],
  [
    "inter-omnia",
    "Inter omnia, corpus et cura.",
    "Biomarkers",
    "food",
    "A plate of leafy greens, avocado, and pomegranate seeds",
  ],
  [
    "parva-initia",
    "Parva initia, magna itinera.",
    "Fitness",
    "running",
    "A runner climbing a flight of concrete stairs",
  ],
  [
    "vita-per-annos",
    "Vita per annos, non per numeros.",
    "Longevity",
    "nature",
    "Sunlight filtering through a green forest",
  ],
  [
    "mens-et-motus",
    "Mens et motus in concordia.",
    "Fitness",
    "strength",
    "A person lifting a barbell in a gym",
  ],
  [
    "quotidie-bene",
    "Quotidie bene, paulatim longe.",
    "Healthy living",
    "food",
    "A fresh salad with avocado and pomegranate seeds",
  ],
  [
    "quietis-spatium",
    "Quietis spatium, vitae rhythmus.",
    "Recovery",
    "nature",
    "A tranquil sunlit forest",
  ],
  [
    "numeri-narrant",
    "Numeri narrant, tempus docet.",
    "Biomarkers",
    "conversation",
    "Two adults in conversation at a sunlit table",
  ],
  [
    "ars-vivendi",
    "Ars vivendi, dies post diem.",
    "Longevity",
    "walking",
    "Hikers following a path through the mountains",
  ],
  [
    "novum-iter",
    "Novum iter, eadem curiositas.",
    "Healthy living",
    "recovery",
    "A person meditating with eyes closed",
  ],
  [
    "in-aequilibrio",
    "In aequilibrio, semper.",
    "Fitness",
    "running",
    "A close view of a runner ascending stairs",
  ],
];
const headings = [
  "Lacus vitae, aliquam erat",
  "In praesentia, nova via",
  "Parva momenta, magna vis",
  "Tempus et habitus",
  "Vita in aequilibrio",
];
export const articles: Article[] = seeds.map(
  ([slug, title, category, image, alt], i) => {
    const length = i % 4 === 0 ? "long" : i % 4 === 3 ? "short" : "standard";
    const sections = length === "long" ? 5 : length === "short" ? 2 : 3;
    const blocks: Block[] = [{ type: "paragraph", text: paragraphs[i % 5] }];
    for (let s = 0; s < sections; s++) {
      blocks.push({
        type: "h2",
        id: `section-${s + 1}`,
        text: headings[(s + i) % 5],
      });
      blocks.push({ type: "paragraph", text: paragraphs[(i + s + 1) % 5] });
      if (length !== "short")
        blocks.push({ type: "paragraph", text: paragraphs[(i + s + 3) % 5] });
      if (s === 0 && (length === "long" || i % 3 === 1)) {
        blocks.push({
          type: "quote",
          text: "“Non est vivere, sed valere vita est. Lorem ipsum dolor sit amet, in praesentia semper.”",
        });
        if (length === "long")
          blocks.push(
            { type: "h3", id: "small-moments", text: "Interdum et malesuada" },
            { type: "paragraph", text: paragraphs[(i + 2) % 5] },
          );
      }
      if (s === 1 && length !== "short" && (length === "long" || i % 2 === 0))
        blocks.push({
          type: "list",
          items: [
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
            "Praesent vitae lacus vel urna tempus sollicitudin.",
            "Aliquam erat volutpat, in finibus lorem et sapien.",
          ],
        });
      if (s === 2 && length === "long")
        blocks.push(
          {
            type: "image",
            image: "recovery",
            alt: "A person sitting quietly in meditation",
            text: "Lorem ipsum dolor sit amet, in luce naturali.",
          },
          {
            type: "callout",
            text: "Nulla facilisi. Integer vitae sapien in magna volutpat tincidunt. Sed faucibus, urna sed tempus posuere, enim erat finibus justo, vitae consequat lorem magna non tellus.",
          },
        );
      if (s === 3 && length === "long")
        blocks.push({
          type: "table",
          rows: [
            ["Lorem ipsum", "Tempus", "Aliquam"],
            ["Vitae nunc", "Prima", "Sed posuere"],
            ["Quisque erat", "Secunda", "In finibus"],
            ["Nunc viverra", "Tertia", "Vel sapien"],
          ],
        });
    }
    // Complete each fixture within its specified length; reading time uses actual block text.
    const target = length === "long" ? 1120 : length === "short" ? 395 : 695;
    const textOf = (bs: Block[]) =>
      bs
        .flatMap((b) => [
          b.text || "",
          ...(b.items || []),
          ...(b.rows || []).flat(),
        ])
        .join(" ");
    let wordCount = () => textOf(blocks).trim().split(/\s+/).length;
    let extra = 0;
    while (wordCount() < target - 40) {
      blocks.push({ type: "paragraph", text: paragraphs[(i + extra++) % 5] });
    }
    const words = wordCount();
    return {
      id: `article-${i}`,
      slug,
      title,
      category,
      image,
      alt,
      deck: [
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus vitae sem, in praesentia semper.",
        "Aliquam erat volutpat. Sed vitae justo in sapien fermentum varius, vel tempus lorem.",
        "Curabitur at nisl vel erat finibus interdum. Praesent elementum, vitae in aequilibrio.",
      ][i % 3],
      tags: [category, i % 2 ? "Daily life" : "Movement"],
      date: `2026-11-${String(28 - i * 2).padStart(2, "0")}`,
      blocks,
      words,
      minutes: Math.ceil(words / 220),
      related: [1, 2, 3].map((n) => `article-${(i + n) % 12}`),
      length,
    };
  },
);

// Replace commissioned slots while retaining stable URLs, IDs, and saved bookmarks.
for (const post of editorialPosts) {
  const article = articles.find((a) => a.slug === post.slug);
  if (!article) throw new Error(`Unknown editorial slot: ${post.slug}`);
  Object.assign(article, post, {
    blocks: post.blocks as Block[],
    status: "educational",
  });
  article.tags = [
    post.category,
    ...post.title.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/),
  ];
  article.words = article.blocks
    .flatMap((block) => [
      block.text || "",
      ...(block.items || []),
      ...(block.rows || []).flat(),
      ...(block.links || []).map((link) => link.label),
    ])
    .join(" ")
    .trim()
    .split(/\s+/).length;
  article.minutes = Math.ceil(article.words / 220);
  article.length =
    article.words < 600 ? "short" : article.words < 1000 ? "standard" : "long";
}

// Prefer the same topic, then adjacent topics, for a coherent next read.
const adjacentTopics: Record<string, string[]> = {
  "Healthy living": ["Fitness", "Recovery", "Longevity"],
  Biomarkers: ["Healthy living", "Longevity"],
  Fitness: ["Recovery", "Healthy living"],
  Recovery: ["Fitness", "Longevity"],
  Longevity: ["Healthy living", "Recovery"],
};
for (const article of articles) {
  if (article.status === "educational") continue;
  const relevance = (candidate: Article) =>
    (candidate.category === article.category ? 10 : 0) +
    (adjacentTopics[article.category].includes(candidate.category) ? 3 : 0) +
    (candidate.tags.some((tag) => article.tags.includes(tag)) ? 1 : 0);
  article.related = articles
    .filter((a) => a.id !== article.id && a.status === "educational")
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 3)
    .map((a) => a.id);
}
