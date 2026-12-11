export const kits = [
  {
    id: "coast",
    name: "Coast",
    mood: "Sunlit · easy · naturally active",
    colors: ["#f7f5ee", "#e4e9df", "#31584c"],
    font: "Fraunces + Manrope",
    composition: "Open landscape, generous editorial type, soft corners.",
  },
  {
    id: "garden",
    name: "Garden",
    mood: "Fresh · restorative · grounded",
    colors: ["#f2f5eb", "#dfe8d4", "#36502b"],
    font: "Georgia + Manrope",
    composition:
      "Portrait imagery, botanical greens, traditional editorial rhythm.",
  },
  {
    id: "mineral",
    name: "Mineral",
    mood: "Tactile · architectural · composed",
    colors: ["#f1eeea", "#e0d9d1", "#51483f"],
    font: "System sans + Manrope",
    composition: "Precise type, square surfaces, a wide architectural image.",
  },
  {
    id: "daylight",
    name: "Daylight",
    mood: "Warm · happy · quietly expressive",
    colors: ["#fff5e9", "#f0d9c7", "#83482e"],
    font: "Fraunces + Manrope",
    composition:
      "Expressive headlines, warm color fields, rounded photographs.",
  },
  {
    id: "stillwater",
    name: "Stillwater",
    mood: "Clear · modern · serene",
    colors: ["#f0f5f5", "#d8e7e9", "#285666"],
    font: "Manrope + system sans",
    composition: "Balanced split layout, clean geometry, crisp data panels.",
  },
] as const;
export type Kit = (typeof kits)[number]["id"];
export const isKit = (v: unknown): v is Kit => kits.some((k) => k.id === v);
export type Profile = {
  name: string;
  birthdate: string;
  location: string;
  sex: string;
  ancestry: string;
  menopause: string;
  diagnoses: string;
  medicines: string;
  family: string;
  smoking: string;
  bp: string;
  height: string;
  weight: string;
  goals: string;
  diet: string;
  allergies: string;
  sleep: string;
  activity: string;
  insurance: string;
};
export const initialProfile: Profile = {
  name: "Jo Ann",
  birthdate: "1974-08-18",
  location: "Burlington, Vermont",
  sex: "Unknown",
  ancestry: "",
  menopause: "Unknown",
  diagnoses: "Unknown",
  medicines: "Unknown",
  family: "Unknown",
  smoking: "Unknown",
  bp: "",
  height: "",
  weight: "",
  goals: "Stay strong for hiking and everyday life",
  diet: "No preference",
  allergies: "",
  sleep: "",
  activity: "",
  insurance: "",
};
export function ageAt(birth: string, date: string) {
  const b = new Date(birth + "T12:00:00"),
    d = new Date(date + "T12:00:00");
  if (!Number.isFinite(+b) || !Number.isFinite(+d) || d < b) return null;
  return (
    d.getFullYear() -
    b.getFullYear() -
    (d.getMonth() < b.getMonth() ||
    (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())
      ? 1
      : 0)
  );
}
export type Kind = "blood-tests" | "dexa" | "vo2-max";
export type Measure = {
  id: string;
  name: string;
  unit: string;
  kind: Kind;
  group: string;
  definition: string;
  limits: string;
  source: string;
  sourceName: string;
  method: string;
  values: number[];
  reference?: [number, number];
  precision?: number;
};
export const measures: Measure[] = [
  {
    id: "ldl",
    name: "LDL cholesterol",
    unit: "mg/dL",
    kind: "blood-tests",
    group: "Lipids",
    definition:
      "The concentration of cholesterol carried in low-density lipoprotein particles. LDL-C measures their cholesterol content, not the number of particles.",
    limits:
      "LDL-C belongs in a wider cardiovascular assessment. Blood pressure, smoking, diabetes, kidney health, medicines and family history can affect the discussion. No personal treatment target or risk percentage is calculated here.",
    source: "https://medlineplus.gov/cholesterol.html",
    sourceName: "MedlinePlus · Cholesterol",
    method: "Calculated LDL-C · synthetic lab method",
    values: [132, 126, 118],
  },
  {
    id: "total",
    name: "Total cholesterol",
    unit: "mg/dL",
    kind: "blood-tests",
    group: "Lipids",
    definition:
      "The combined cholesterol concentration carried in the different lipoproteins in your blood.",
    limits:
      "A total does not describe each lipid fraction. Read it alongside LDL-C, HDL-C, triglycerides and overall clinical context.",
    source: "https://medlineplus.gov/cholesterol.html",
    sourceName: "MedlinePlus · Cholesterol",
    method: "Enzymatic assay · synthetic",
    values: [218, 210, 202],
  },
  {
    id: "hdl",
    name: "HDL cholesterol",
    unit: "mg/dL",
    kind: "blood-tests",
    group: "Lipids",
    definition:
      "The cholesterol carried in high-density lipoprotein particles.",
    limits:
      "A higher HDL-C value is not a guarantee of protection. It does not cancel an elevated LDL-C value.",
    source: "https://medlineplus.gov/cholesterol.html",
    sourceName: "MedlinePlus · Cholesterol",
    method: "Enzymatic assay · synthetic",
    values: [62, 63, 64],
  },
  {
    id: "triglycerides",
    name: "Triglycerides",
    unit: "mg/dL",
    kind: "blood-tests",
    group: "Lipids",
    definition:
      "A type of fat circulating in blood. Meals, alcohol, medicines and metabolic conditions can affect the result.",
    limits:
      "Collection conditions matter. These fictional lipid samples were collected after an overnight fast.",
    source: "https://medlineplus.gov/lab-tests/triglycerides-test/",
    sourceName: "MedlinePlus · Triglycerides",
    method: "Enzymatic assay · synthetic",
    values: [120, 105, 100],
  },
  {
    id: "hba1c",
    name: "HbA1c",
    unit: "%",
    kind: "blood-tests",
    group: "Glucose regulation",
    definition:
      "The proportion of hemoglobin with glucose attached. It reflects average blood glucose over roughly the preceding three months.",
    limits:
      "Red-cell turnover, some hemoglobin variants and other conditions can affect HbA1c. Screening thresholds differ from individual treatment goals. Pregnancy and testing method matter.",
    source:
      "https://www.niddk.nih.gov/health-information/diagnostic-tests/a1c-test",
    sourceName: "NIDDK · The A1C test",
    method: "NGSP-certified venous assay · synthetic",
    values: [5.6, 5.5, 5.4],
    precision: 1,
  },
  {
    id: "glucose",
    name: "Fasting plasma glucose",
    unit: "mg/dL",
    kind: "blood-tests",
    group: "Glucose regulation",
    definition:
      "The glucose concentration in plasma after at least eight hours without calories.",
    limits:
      "This is one moment in time. Illness, medicines and collection conditions can affect it. A screening result alone is not a diagnosis.",
    source:
      "https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis",
    sourceName: "NIDDK · Diabetes tests",
    method: "Venous plasma · fasting ≥8 hours · synthetic",
    values: [98, 95, 92],
  },
  {
    id: "fat",
    name: "Body fat",
    unit: "%",
    kind: "dexa",
    group: "Body composition",
    definition:
      "The proportion of total DXA-estimated mass attributed to fat tissue.",
    limits:
      "Body fat percentage is not a diagnosis. Device, software, positioning and hydration affect comparisons. No universal ideal range is assigned.",
    source: "https://iscd.org/official-positions-2023/",
    sourceName: "ISCD · Official adult positions (2023)",
    method: "Whole-body DXA · same synthetic device",
    values: [34.2, 33.5, 32.8],
    precision: 1,
  },
  {
    id: "lean",
    name: "Lean soft-tissue mass",
    unit: "kg",
    kind: "dexa",
    group: "Body composition",
    definition:
      "DXA-estimated tissue excluding fat and bone mineral. It includes more than skeletal muscle.",
    limits:
      "Lean soft tissue is not a direct measure of muscle strength. Device consistency and hydration are important.",
    source: "https://iscd.org/official-positions-2023/",
    sourceName: "ISCD · Official adult positions (2023)",
    method: "Whole-body DXA · same synthetic device",
    values: [40.1, 40.5, 40.9],
    precision: 1,
  },
  {
    id: "bmd",
    name: "Lumbar spine L1–L4 BMD",
    unit: "g/cm²",
    kind: "dexa",
    group: "Bone density",
    definition:
      "Areal bone mineral density at the lumbar spine, measured in grams per square centimeter.",
    limits:
      "Bone density is site-specific. It is separate from whole-body composition and bone mineral content. Interpretation also needs technical quality and clinical history.",
    source: "https://iscd.org/official-positions-2023/",
    sourceName: "ISCD · Official adult positions (2023)",
    method: "PA spine DXA · same synthetic device",
    values: [0.942, 0.944, 0.947],
    precision: 3,
  },
  {
    id: "tscore",
    name: "Lumbar spine T-score",
    unit: "SD",
    kind: "dexa",
    group: "Bone density",
    definition:
      "The reported difference from a young-adult reference mean, expressed in standard deviations.",
    limits:
      "T-score classification is generally used in postmenopausal women and men age 50 or older. Jo Ann’s menopausal context is unknown, so this demo does not apply a diagnostic label.",
    source: "https://iscd.org/official-positions-2023/",
    sourceName: "ISCD · Official adult positions (2023)",
    method: "PA spine DXA · report reference database",
    values: [-1.0, -0.9, -0.9],
    precision: 1,
  },
  {
    id: "zscore",
    name: "Lumbar spine Z-score",
    unit: "SD",
    kind: "dexa",
    group: "Bone density",
    definition:
      "The reported difference from an age-matched reference mean, expressed in standard deviations.",
    limits:
      "Z-scores are preferred before menopause. The original report’s reference database and self-reported ethnicity matter. The demo preserves the score; it does not recalculate it from a profile edit.",
    source: "https://iscd.org/official-positions-2023/",
    sourceName: "ISCD · Official adult positions (2023)",
    method: "PA spine DXA · report reference database",
    values: [-0.3, -0.2, -0.2],
    precision: 1,
  },
  {
    id: "vo2",
    name: "VO₂peak",
    unit: "mL/kg/min",
    kind: "vo2-max",
    group: "Cardiorespiratory fitness",
    definition:
      "The highest oxygen consumption recorded in this exercise test, expressed relative to body mass.",
    limits:
      "Reported as VO₂peak, not automatically VO₂max. These are measured treadmill cardiopulmonary exercise tests, not wearable estimates. Treadmill and cycle references are not interchangeable.",
    source: "https://pubmed.ncbi.nlm.nih.gov/34809986/",
    sourceName: "FRIEND · Updated reference standards (2022)",
    method: "Treadmill CPET · measured breath-by-breath gas exchange",
    values: [29.4, 30.2, 31.1],
    precision: 1,
  },
];
export const dates = ["2025-12-03", "2026-06-03", "2026-12-03"];
export const displayDate = (v: string) =>
  new Date(v + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export type ReportRow = {
  id: string;
  value: string;
  unit: string;
  excluded?: boolean;
};
export type Report = {
  schema: 1;
  type: Kind;
  date: string;
  source: string;
  method: string;
  rows: ReportRow[];
};
export function sampleReport(type: Kind = "blood-tests"): Report {
  return {
    schema: 1,
    type,
    date: "2026-12-10",
    source: "Panacea fictional demonstration report",
    method:
      type === "blood-tests"
        ? "Synthetic laboratory; each analyte uses its sample method"
        : type === "dexa"
          ? "Synthetic DXA report"
          : "Synthetic treadmill CPET",
    rows: measures
      .filter((m) => m.kind === type)
      .map((m) => ({ id: m.id, value: String(m.values[2]), unit: m.unit })),
  };
}
export function parseReport(text: string): Report {
  if (text.length > 1000000)
    throw new Error("Choose a JSON report under 1 MB.");
  let r: any;
  try {
    r = JSON.parse(text);
  } catch {
    throw new Error(
      "This file is not valid JSON. Choose a supported structured report or use the sample.",
    );
  }
  if (
    !r ||
    r.schema !== 1 ||
    !["blood-tests", "dexa", "vo2-max"].includes(r.type) ||
    !Array.isArray(r.rows) ||
    r.rows.length < 1 ||
    r.rows.length > 30
  )
    throw new Error(
      "Use schema 1, a supported report type, and 1–30 rows. See the format example.",
    );
  if (
    typeof r.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(r.date) ||
    !Number.isFinite(+new Date(r.date + "T12:00:00")) ||
    new Date(r.date + "T12:00:00").toISOString().slice(0, 10) !== r.date
  )
    throw new Error("Provide a real report date in YYYY-MM-DD format.");
  if (
    typeof r.source !== "string" ||
    !r.source.trim() ||
    typeof r.method !== "string" ||
    !r.method.trim()
  )
    throw new Error("A report source and measurement method are required.");
  return {
    schema: 1,
    type: r.type,
    date: r.date,
    source: r.source.slice(0, 200),
    method: r.method.slice(0, 300),
    rows: r.rows.map((v: any) => ({
      id: typeof v.id === "string" ? v.id : "",
      value:
        typeof v.value === "number" || typeof v.value === "string"
          ? String(v.value)
          : "",
      unit: typeof v.unit === "string" ? v.unit : "",
    })),
  };
}
export function rowError(row: ReportRow, type: Kind): string {
  if (row.excluded) return "";
  const m = measures.find((v) => v.id === row.id && v.kind === type);
  if (!m) return "Choose a recognized measurement or exclude this row.";
  if (row.value.trim() === "" || !Number.isFinite(Number(row.value)))
    return "Enter a finite numeric result.";
  if (Number(row.value) < 0 && !["tscore", "zscore"].includes(row.id))
    return "This measurement cannot be negative.";
  if (m.unit === "%" && Number(row.value) > 100)
    return "A percentage cannot exceed 100.";
  if (row.unit !== m.unit)
    return `Confirm the original report uses ${m.unit}. No automatic unit conversion is applied.`;
  return "";
}
export function reportErrors(r: Report): string[] {
  const active = r.rows.filter((v) => !v.excluded);
  return [
    ...r.rows.map((v) => rowError(v, r.type)).filter(Boolean),
    ...(!active.length ? ["Keep at least one measurement."] : []),
    ...(new Set(active.map((v) => v.id)).size !== active.length
      ? ["Each measurement may appear only once."]
      : []),
  ];
}
export function glucoseContext(id: string, value: number) {
  if (id === "hba1c")
    return value < 5.7
      ? "Below the 5.7% prediabetes screening threshold."
      : value < 6.5
        ? "In the 5.7% to <6.5% prediabetes screening band. Discuss with a clinician."
        : "At or above the 6.5% diabetes screening threshold. Clinical confirmation is needed.";
  if (id === "glucose")
    return value < 100
      ? "Below the 100 mg/dL prediabetes screening threshold."
      : value < 126
        ? "In the 100 to <126 mg/dL prediabetes screening band. Discuss with a clinician."
        : "At or above the 126 mg/dL diabetes screening threshold. Clinical confirmation is needed.";
  return "";
}
export const providerRecords = [
  {
    id: "lake-primary",
    name: "Lake House Primary Care",
    role: "Primary care practice",
    type: "Primary care",
    place: "Burlington",
    format: "In person & video",
    patients: "Accepting inquiries",
    network: "Unknown",
    languages: "English",
    initials: "LH",
    services:
      "Preventive visits, ongoing primary care, and review of outside test results.",
    description:
      "A fictional independent primary care practice used to demonstrate how a family could compare care options. No clinicians, insurance contracts or appointment inventory are represented.",
  },
  {
    id: "green-mountain-pt",
    name: "Green Mountain Movement",
    role: "Physical therapy practice",
    type: "Physical therapy",
    place: "Burlington",
    format: "In person",
    patients: "Not accepting new patients",
    network: "Unknown",
    languages: "English",
    initials: "GM",
    services:
      "Movement assessment, rehabilitation, and strength and balance support.",
    description:
      "A fictional physical therapy service location. Use the shortlist to compare practical questions, including referral requirements and visit costs.",
  },
  {
    id: "mira-chen",
    name: "Mira Chen, MD",
    role: "Family medicine physician",
    type: "Primary care",
    place: "South Burlington",
    format: "In person & video",
    patients: "Accepting inquiries",
    network: "Not verified",
    languages: "English, Mandarin (sample)",
    initials: "MC",
    services:
      "Adult preventive care, longitudinal care, and discussion of cardiovascular risk.",
    description:
      "A fictional clinician at the fictional Birch Family Practice, South Burlington service location. This sample does not represent an actual license or affiliation.",
  },
  {
    id: "elena-rivera",
    name: "Elena Rivera, PT, DPT",
    role: "Physical therapist",
    type: "Physical therapy",
    place: "South Burlington",
    format: "In person",
    patients: "Unknown",
    network: "Unknown",
    languages: "English, Spanish (sample)",
    initials: "ER",
    services: "Individual rehabilitation and return to everyday movement.",
    description:
      "A fictional clinician at the fictional Everyday Motion practice. New-patient status is unknown and does not indicate an available appointment.",
  },
];
export const supplements = [
  {
    id: "vitamin-d",
    name: "Vitamin D",
    category: "Vitamins",
    summary:
      "An essential nutrient. A supplement is one possible source, depending on intake and clinical circumstances.",
    details:
      "Vitamin D supports calcium absorption and bone health. Whether to test or supplement depends on the person. This ingredient guide does not set an individual dose or diagnose deficiency.",
    caution:
      "Too much supplemental vitamin D can be harmful. Review total intake and medicines with a clinician or pharmacist.",
    source: "https://ods.od.nih.gov/factsheets/VitaminD-Consumer/",
  },
  {
    id: "creatine",
    name: "Creatine",
    category: "Performance",
    summary:
      "An ingredient studied in particular exercise and training settings.",
    details:
      "Creatine is found in the body and some foods. Studies often examine creatine monohydrate in conjunction with training. Results in a specific study population do not establish benefit for everyone.",
    caution:
      "Discuss medical conditions and medicines before use. Product formulation and dose vary. This guide gives no personal dosing recommendation.",
    source:
      "https://ods.od.nih.gov/factsheets/ExerciseandAthleticPerformance-Consumer/",
  },
  {
    id: "supplement-labels",
    name: "Reading a supplement label",
    category: "Choosing carefully",
    summary: "Separate what is in a product from what it has been shown to do.",
    details:
      "Look for the ingredient, serving size, amount per serving, other ingredients and manufacturer contact information. A quality seal concerns particular quality checks; it does not establish benefit or safety for an individual.",
    caution:
      "Supplements are not FDA-approved for safety and effectiveness before sale. Allergens and cross-contact require product-specific confirmation.",
    source: "https://ods.od.nih.gov/factsheets/WYNTK-Consumer/",
  },
];
export const foods = [
  {
    id: "intervale-market",
    name: "Intervale Table",
    category: "Farm market",
    place: "Burlington",
    delivery: "Pickup",
    diet: "Produce & pantry",
    summary:
      "Seasonal vegetables, fruit and pantry staples in a fictional neighborhood market.",
    allergens: "Not verified. Ask the vendor about handling and cross-contact.",
    image: "food",
  },
  {
    id: "everyday-kitchen",
    name: "Everyday Kitchen",
    category: "Prepared meals",
    place: "Burlington",
    delivery: "Delivery",
    diet: "Vegetarian options",
    summary:
      "Prepared meals with a rotating menu. A sample listing for comparing everyday food support.",
    allergens:
      "Ingredients and allergen handling are not verified. A dietary label is not a safety assurance.",
    image: "conversation",
  },
  {
    id: "orchard-pantry",
    name: "Orchard & Pantry",
    category: "Grocer",
    place: "South Burlington",
    delivery: "Pickup & delivery",
    diet: "Produce & pantry",
    summary:
      "A fictional grocer with produce, grains and convenient kitchen basics.",
    allergens:
      "No product-level allergen information. Confirm each item directly.",
    image: "food",
  },
];
