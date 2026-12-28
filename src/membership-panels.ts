// Grouped as in the supplied blood and urine test menu. Ratios and eGFR
// are calculations, not extra assays. Report one race-free filtration estimate.
export const labGroups = [
  {
    name: "Core blood work",
    summary: "Cholesterol, blood sugar, kidney and liver function, blood cells",
    items: [
      [
        "Heart health · Lipid panel",
        "Total, LDL, HDL and non-HDL cholesterol, triglycerides, LDL/HDL ratio and total cholesterol/HDL ratio.",
      ],
      [
        "Kidneys, liver and metabolism · Comprehensive metabolic panel",
        "Glucose, blood urea nitrogen (BUN), creatinine, calcium, sodium, potassium, chloride, carbon dioxide, total protein, albumin, total bilirubin, alkaline phosphatase, AST and ALT.",
      ],
      [
        "Additional reported values",
        "Estimated kidney filtration (eGFR), globulin, BUN/creatinine ratio and albumin/globulin ratio.",
      ],
      [
        "Blood cells · Complete blood count with differential",
        "Red and white blood cell counts, hemoglobin, hematocrit, red cell indices (MCV, MCH, MCHC, RDW), platelet count and mean platelet volume. The differential breaks down white cells into neutrophils, lymphocytes, monocytes, eosinophils and basophils.",
      ],
    ],
  },
  {
    name: "Panacea’s extended panel",
    summary: "ApoB, inflammation, insulin, thyroid, nutrients and hormones",
    items: [
      [
        "Heart health and inflammation",
        "Apolipoprotein B (ApoB) and high-sensitivity C-reactive protein (hs-CRP).",
      ],
      ["Metabolic health", "Fasting insulin, C-peptide, leptin and uric acid."],
      [
        "Thyroid function and antibodies",
        "Free thyroxine (T4), thyroglobulin antibodies (TgAb) and thyroid peroxidase antibodies (TPOAb).",
      ],
      [
        "Vitamins, minerals and iron stores",
        "Vitamin D3, magnesium, zinc, iron, iron saturation, iron-binding capacity, ferritin and methylmalonic acid (MMA).",
      ],
      [
        "Fatty acids",
        "Total omega-3, DHA, DPA, EPA, total omega-6, the omega-6/omega-3 ratio and the arachidonic acid/EPA ratio.",
      ],
      ["Hormones", "Total and free testosterone."],
    ],
  },
  {
    name: "Tests by clinician request",
    summary: "A1c, thyroid-stimulating hormone and urinalysis",
    items: [
      [
        "Blood sugar · Hemoglobin A1c",
        "A1c reflects your average blood sugar over the past two to three months. Glucose shows your level at the time of the test.",
      ],
      [
        "Thyroid · TSH",
        "Thyroid-stimulating hormone signals the thyroid to make hormones. A clinician can interpret it alongside free T4.",
      ],
      [
        "Urinalysis · Separate urine sample",
        "Color, appearance, specific gravity, pH, glucose, bilirubin, ketones, blood, protein, nitrite and leukocyte esterase. Microscopy can show white and red blood cells, squamous epithelial cells, bacteria and hyaline casts.",
      ],
    ],
  },
];

// A second view of the included rows, organized by area of health. Use the
// actual menu entries so “Free T4” opens the thyroxine row, for example,
// rather than a mention of T4 in the clinician-requested TSH notes.
const [lipids, chemistry, , bloodCount] = labGroups[0].items;
const [heart, metabolism, thyroid, nutrients, fattyAcids, hormones] =
  labGroups[1].items;
export const markerAreas = [
  {
    name: "Heart & inflammation",
    markers: [
      ["LDL cholesterol", lipids],
      ["HDL cholesterol", lipids],
      ["Triglycerides", lipids],
      ["ApoB", heart],
      ["hs-CRP", heart],
    ],
  },
  {
    name: "Metabolic health",
    markers: [
      ["Glucose", chemistry],
      ["Fasting insulin", metabolism],
      ["C-peptide", metabolism],
      ["Leptin", metabolism],
      ["Uric acid", metabolism],
    ],
  },
  {
    name: "Kidneys & liver",
    markers: [
      ["Creatinine", chemistry],
      ["Blood urea nitrogen", chemistry],
      ["Albumin", chemistry],
      ["AST", chemistry],
      ["ALT", chemistry],
    ],
  },
  {
    name: "Blood cells & iron",
    markers: [
      ["Hemoglobin", bloodCount],
      ["White blood cells", bloodCount],
      ["Platelets", bloodCount],
      ["Iron", nutrients],
      ["Ferritin", nutrients],
    ],
  },
  {
    name: "Thyroid & hormones",
    markers: [
      ["Free T4", thyroid],
      ["Thyroid peroxidase antibodies", thyroid],
      ["Thyroglobulin antibodies", thyroid],
      ["Total and free testosterone", hormones],
    ],
  },
  {
    name: "Nutrients & fatty acids",
    markers: [
      ["Vitamin D3", nutrients],
      ["Magnesium", nutrients],
      ["Zinc", nutrients],
      ["Omega-3", fattyAcids],
      ["DHA", fattyAcids],
    ],
  },
] as const;
