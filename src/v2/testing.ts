export const testingTypes = {
  "vo2-max": {
    name: "VO₂ testing",
    prompt: "Want an updated VO₂ score?",
    description:
      "Find a local assessment and compare the test method with your previous report.",
  },
  dexa: {
    name: "Body composition testing",
    prompt: "Want updated body composition results?",
    description:
      "Explore local body composition testing and compare methods, including DXA.",
  },
  "blood-tests": {
    name: "Blood work",
    prompt: "Time to revisit your blood work?",
    description:
      "Explore local collection options and discuss which tests and timing fit your care plan.",
  },
} as const;
export const testingResources = [
  {
    id: "lakeview-performance-lab",
    name: "Lakeview Performance Lab",
    type: "vo2-max",
    place: "Burlington · South End",
    category: "Exercise assessment",
    price: "$175",
    duration: "60–75 minutes",
    format: "Measured treadmill CPET",
    summary:
      "A one-to-one exercise assessment with breath-by-breath gas analysis and a plain-language report review.",
    story:
      "Exercise physiologist Casey Morgan started Lakeview after seeing recreational hikers and runners leave assessments with a number but little understanding of the test. The small team makes space for questions before and after the treadmill session.",
    includes: [
      "Pre-test health and suitability review",
      "Treadmill protocol with measured oxygen consumption",
      "Report with protocol, units, and measured VO₂peak",
      "A discussion of the report and questions for your care team",
    ],
    preparation:
      "Ask about suitability, pre-test food and exercise instructions, and whether clinician clearance is needed. Do not change medicines without guidance.",
    confirm:
      "Ask whether the protocol matches your earlier treadmill assessment. A cycle test or wearable estimate is a different comparison.",
  },
  {
    id: "green-mountain-imaging",
    name: "Green Mountain Imaging Studio",
    type: "dexa",
    place: "South Burlington · Dorset Street area",
    category: "Imaging & body composition",
    price: "$120",
    duration: "30–45 minutes",
    format: "Whole-body DXA; spine/hip services discussed separately",
    summary:
      "A quiet imaging visit with a clear distinction between body composition and site-specific bone-density testing.",
    story:
      "Imaging technologist Rowan Ellis opened the studio to make the practical details of a scan easier to understand: what it measures, which report you receive, and who helps interpret it afterward.",
    includes: [
      "Whole-body composition report with lean and fat estimates",
      "Device and software details for future comparisons",
      "Time to discuss positioning and report access",
      "Separate information on spine/hip bone-density services and referral requirements",
    ],
    preparation:
      "Confirm scan suitability, pregnancy screening, clothing instructions, and any referral requirements with the facility.",
    confirm:
      "Ask whether the same device and software can be used. The sample price covers whole-body composition; confirm fees and ordering requirements for a diagnostic bone-density scan.",
  },
  {
    id: "birch-collection-room",
    name: "Birch Community Collection Room",
    type: "blood-tests",
    place: "Burlington · Downtown",
    category: "Laboratory collection",
    price: "$35 collection fee",
    duration: "15–20 minutes",
    format: "Venous collection · clinician order required",
    summary:
      "A neighborhood collection option for clinician-ordered blood work, with collection conditions recorded alongside the results.",
    story:
      "Birch began as a morning collection room within a small family practice. Founder Taylor Bennett wanted members to know what to bring, where their results would go, and whom to ask when a report arrived.",
    includes: [
      "Order and identity check before collection",
      "Collection date and fasting conditions recorded",
      "Results delivered through the ordering practice",
      "An itemized estimate before proceeding",
    ],
    preparation:
      "Bring the test order and confirm fasting instructions with the ordering practice. Do not fast or change medicines just because a test appears in this directory.",
    confirm:
      "The sample collection fee excludes laboratory test charges. Confirm the full cost, insurance network, and follow-up arrangements.",
  },
] as const;
