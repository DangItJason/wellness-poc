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
  if (!i) return "No earlier result";
  const diff = Number((m.values[i] - m.values[i - 1]).toFixed(1));
  const unit = m.unit === "%" ? "percentage points" : m.unit;
  return `${diff > 0 ? "+" : ""}${diff.toFixed(m.precision ?? 0)} ${unit} from previous result`;
}
export const services = [
  {
    id: "blood-tests",
    number: "01",
    name: "Blood tests",
    eyebrow: "Lipids · Glucose · Inflammation",
    description:
      "Cholesterol, triglycerides, HbA1c, fasting glucose, high-sensitivity CRP, and hemoglobin: eight biomarkers with individual guides and result histories.",
    detail:
      "Blood biomarkers are measurable characteristics in a blood sample. This report covers a lipid profile—cholesterol and triglycerides—alongside blood-glucose markers, high-sensitivity CRP, and hemoglobin.",
    limits:
      "A laboratory reference range is a comparison interval, not an individual treatment target. Interpretation also depends on symptoms, medical history, the reason for testing, and the laboratory’s method.",
    source: {
      label: "MedlinePlus — Understanding lab results",
      href: "https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/",
    },
    image: "conversation",
    alt: "Two adults in conversation at a sunlit table",
    topic: "Biomarkers",
  },
  {
    id: "vo2-max",
    number: "02",
    name: "VO₂ max",
    eyebrow: "Cardiorespiratory fitness",
    description:
      "Maximum oxygen use during intense exercise, reported in mL/kg/min. A measure of aerobic capacity, with results charted over time.",
    detail:
      "VO₂ max measures the highest rate of oxygen use during intense exercise. It describes cardiorespiratory fitness, or aerobic capacity, and is reported here in milliliters of oxygen per kilogram of body weight per minute.",
    limits:
      "Cardiopulmonary exercise testing measures breathing and gas exchange during treadmill or cycle exercise. Test protocol, effort, and health history inform interpretation. VO₂ max does not measure strength or provide a complete assessment of health.",
    source: {
      label: "American Thoracic Society — Exercise testing",
      href: "https://site.thoracic.org/advocacy-patients/patient-resources/cardiopulmonary-exercise-testing-cpet",
    },
    image: "running",
    alt: "A runner climbing a flight of concrete stairs",
    topic: "Fitness",
  },
  {
    id: "dexa",
    number: "03",
    name: "DEXA scan",
    eyebrow: "Body composition",
    description:
      "Fat mass, lean soft-tissue mass, bone mineral content, and body-fat percentage, with scan results compared across dates.",
    detail:
      "A DEXA scan uses dual-energy X-ray absorptiometry, also called DXA. A body-composition report estimates fat mass, lean soft-tissue mass, and bone mineral content, with body fat expressed as a percentage of total measured mass.",
    limits:
      "Lean soft-tissue mass is not a direct measurement of skeletal muscle. Bone mineral content is different from bone mineral density, which is used in bone-health assessment. Scan positioning and measurement methods matter when comparing results.",
    source: {
      label: "ISCD — Body-composition positions",
      href: "https://iscd.org/text-based-official-adult-positions/",
    },
    image: "strength",
    alt: "A person lifting a barbell in a gym",
    topic: "Biomarkers",
  },
];
