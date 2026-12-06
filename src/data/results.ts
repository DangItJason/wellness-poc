export const dates = ["2025-12-03", "2026-06-03", "2026-12-03"];
export const dateLabel = (date: string, short = false) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-US", {
    month: short ? "short" : "long",
    day: "numeric",
    year: "numeric",
  });
export type Metric = {
  id: string;
  name: string;
  unit: string;
  values: number[];
  category: string;
  precision?: number;
};
export const blood: Metric[] = [
  {
    id: "total",
    name: "Total cholesterol",
    unit: "mg/dL",
    values: [196, 190, 188],
    category: "Lipids",
  },
  {
    id: "ldl",
    name: "LDL cholesterol",
    unit: "mg/dL",
    values: [116, 114, 108],
    category: "Lipids",
  },
  {
    id: "hdl",
    name: "HDL cholesterol",
    unit: "mg/dL",
    values: [58, 56, 59],
    category: "Lipids",
  },
  {
    id: "triglycerides",
    name: "Triglycerides",
    unit: "mg/dL",
    values: [110, 100, 105],
    category: "Lipids",
  },
  {
    id: "hba1c",
    name: "HbA1c",
    unit: "%",
    values: [5.4, 5.5, 5.4],
    category: "Metabolic",
    precision: 1,
  },
  {
    id: "glucose",
    name: "Fasting glucose",
    unit: "mg/dL",
    values: [91, 94, 92],
    category: "Metabolic",
  },
  {
    id: "crp",
    name: "High-sensitivity CRP",
    unit: "mg/L",
    values: [0.9, 1.3, 1.1],
    category: "Inflammation",
    precision: 1,
  },
  {
    id: "hemoglobin",
    name: "Hemoglobin",
    unit: "g/dL",
    values: [14.3, 14.1, 14.2],
    category: "Blood count",
    precision: 1,
  },
];
export const vo2: Metric = {
  id: "vo2",
  name: "VO₂ max",
  unit: "mL/kg/min",
  values: [35.6, 37.1, 36.8],
  category: "Fitness",
  precision: 1,
};
const fat = [18, 17.8, 17.4],
  lean = [54, 54.7, 54.6],
  bone = [3, 3, 3];
const total = fat.map((f, i) => Number((f + lean[i] + bone[i]).toFixed(1)));
export const dexa: Metric[] = [
  {
    id: "fat",
    name: "Fat mass",
    unit: "kg",
    values: fat,
    category: "Body composition",
    precision: 1,
  },
  {
    id: "lean",
    name: "Lean soft-tissue mass",
    unit: "kg",
    values: lean,
    category: "Body composition",
    precision: 1,
  },
  {
    id: "bone",
    name: "Bone mineral content",
    unit: "kg",
    values: bone,
    category: "Body composition",
    precision: 1,
  },
  {
    id: "total-mass",
    name: "Total measured mass",
    unit: "kg",
    values: total,
    category: "Body composition",
    precision: 1,
  },
  {
    id: "body-fat",
    name: "Body fat",
    unit: "%",
    values: fat.map((f, i) => Number(((f / total[i]) * 100).toFixed(1))),
    category: "Body composition",
    precision: 1,
  },
];
export const valueLabel = (m: Metric, i: number) =>
  m.values[i].toFixed(m.precision ?? 0);
export function difference(m: Metric, i: number) {
  if (!i) return "No earlier sample";
  const diff = Number((m.values[i] - m.values[i - 1]).toFixed(1));
  const unit = m.unit === "%" ? "percentage points" : m.unit;
  return `${diff > 0 ? "+" : ""}${diff.toFixed(m.precision ?? 0)} ${unit} from previous sample`;
}
export const services = [
  {
    id: "blood-tests", number: "01", name: "Blood tests", eyebrow: "Understand a blood-test report",
    description: "Learn what a blood-test value can tell you, why the reference range matters, and which questions to bring to follow-up.",
    detail: "A blood test helps answer a particular health question. Understand the names, units, and context on a report before exploring eight fictional measurements.",
    limits: "A result is one part of the picture. Your health history, symptoms, and the reason for testing matter. A value inside or outside a reference range cannot, on its own, confirm your overall health.",
    source: { label: "MedlinePlus — Understanding lab results", href: "https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/" },
    image: "conversation", alt: "Two adults in conversation at a sunlit table", topic: "Biomarkers",
  },
  {
    id: "vo2-max", number: "02", name: "VO₂ max", eyebrow: "Understand aerobic capacity",
    description: "Understand maximum oxygen use during intense exercise, then explore how a fictional aerobic-capacity result is displayed.",
    detail: "VO₂ max describes the greatest rate at which your body can use oxygen during intense exercise. It is one measure of aerobic capacity—not a complete assessment of your fitness or health.",
    limits: "Exercise testing can measure oxygen use while you walk or cycle with monitoring equipment. Whether testing is suitable, how it is performed, and how results are interpreted require qualified assessment. The treadmill history here is a fictional example, not an available test or a recommendation to test.",
    source: { label: "American Thoracic Society — Exercise testing", href: "https://site.thoracic.org/advocacy-patients/patient-resources/cardiopulmonary-exercise-testing-cpet" },
    image: "running", alt: "A runner climbing a flight of concrete stairs", topic: "Fitness",
  },
  {
    id: "dexa", number: "03", name: "DEXA scan", eyebrow: "Understand body composition",
    description: "Learn how a body-composition report separates fat, lean soft tissue, and bone mineral content—and why that is not the same as measuring strength.",
    detail: "A DEXA scan uses X-rays to assess body tissues. This guide focuses on body composition: estimates of fat mass, lean soft tissue, and bone mineral content. Sources may call the same technology DXA.",
    limits: "A body-composition report is different from a clinical assessment of bone density. Lean soft tissue is not pure muscle, and bone mineral content is not bone mineral density. A fictional change in this report does not establish a health benefit or show that testing is appropriate for you.",
    source: { label: "ISCD — Body-composition positions", href: "https://iscd.org/text-based-official-adult-positions/" },
    image: "strength", alt: "A person lifting a barbell in a gym", topic: "Biomarkers",
  },
];
