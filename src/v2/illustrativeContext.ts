// Invented design fixtures. These are not estimates from a population study.
export const illustrativeNote =
  "Illustrative data — made up for this preview. Peer medians and middle-50% bands are invented, not sourced population statistics. A real version would cite a validated dataset, its sample, collection methods, and applicability. These comparisons are not clinical reference ranges or personal treatment goals.";
export const illustrativePeers: Record<
  string,
  { median: number; band: [number, number]; meaning: string; question: string }
> = {
  ldl: {
    median: 125,
    band: [105, 145],
    meaning:
      "Your LDL trend is downward across the sample reports. Your blood pressure, smoking history, family history, and medicine list add context to the primary-care conversation. Keep those profile details up to date before a fuller assessment.",
    question:
      "How do my LDL trend, blood pressure, and family history fit together when we discuss my personal goal?",
  },
  total: {
    median: 210,
    band: [185, 235],
    meaning:
      "Your total cholesterol has moved down across the sample reports. The useful next layer is the balance between LDL, HDL, and triglycerides, rather than judging the total on its own.",
    question:
      "What do the separate lipid measurements add to the story behind my total cholesterol?",
  },
  hdl: {
    median: 59,
    band: [49, 70],
    meaning:
      "Your HDL has moved upward in the sample history. Read it alongside your LDL and triglycerides; a position above a peer median does not cancel the rest of the cardiovascular picture.",
    question: "How should I read HDL alongside the rest of my lipid panel?",
  },
  triglycerides: {
    median: 112,
    band: [80, 155],
    meaning:
      "Your triglycerides have moved down across these fasting sample reports. Your walking and strength routine are useful context to bring, while collection conditions help make the results comparable. The chart cannot tell us what caused the change.",
    question:
      "Were collection conditions consistent enough to compare these results?",
  },
  hba1c: {
    median: 5.5,
    band: [5.2, 5.8],
    meaning:
      "Your sample HbA1c trend has moved down gradually. Your regular movement and work toward a consistent bedtime make the conversation personal, but the results do not establish that either routine caused the change.",
    question:
      "Does this trend change when we would repeat testing, given my history?",
  },
  glucose: {
    median: 96,
    band: [89, 104],
    meaning:
      "Your fasting glucose has moved down in the sample history. Read it together with HbA1c and the fasting conditions so that one morning’s measurement is placed in a longer view.",
    question: "Do my fasting glucose and HbA1c tell a consistent story?",
  },
  fat: {
    median: 35,
    band: [30, 40],
    meaning:
      "Your body-fat percentage is lower than at the first sample scan, while lean soft-tissue mass is higher. For your hiking goal, it is useful to connect this scan history with how strong and capable you feel, rather than making a peer median a target.",
    question:
      "How can we connect these scan results with my strength and hiking goals?",
  },
  lean: {
    median: 40,
    band: [36, 44],
    meaning:
      "Your lean soft-tissue mass has moved upward in the sample scans. Your twice-weekly strength training and hiking goal provide useful context. This measure includes tissue beyond muscle, so pair it with actual strength and function.",
    question:
      "What functional measures would complement this scan for my hiking goal?",
  },
  bmd: {
    median: 0.98,
    band: [0.9, 1.06],
    meaning:
      "Your menopausal context is useful when discussing the spine report. The small change in these sample scans needs the facility’s precision information before anyone calls it a meaningful change.",
    question:
      "Is the difference between these scans larger than this facility’s measurement uncertainty?",
  },
  tscore: {
    median: -0.6,
    band: [-1.2, 0.1],
    meaning:
      "This score already compares the reported spine measurement with a young-adult reference. The invented peer comparison adds a different perspective; it does not replace that reference. Your menopausal context belongs in the clinical discussion.",
    question:
      "Which score and reference are appropriate given my menopausal context?",
  },
  zscore: {
    median: 0,
    band: [-0.6, 0.6],
    meaning:
      "A Z-score already uses an age-matched reference in the source report. This extra invented comparison is only a design example. Checking the original reference database is more useful than treating this preview’s median as a new target.",
    question: "Which reference database was used for my reported Z-score?",
  },
  vo2: {
    median: 28,
    band: [24, 33],
    meaning:
      "Your measured VO₂peak has moved upward across the sample treadmill tests. For someone who wants to stay strong for hiking, this makes the exercise report easier to connect with everyday life. Trail pace, symptoms, and recovery add context that this number cannot capture.",
    question:
      "How does this test connect with the hiking effort and recovery I experience?",
  },
};
export function illustrativePeer(
  id: string,
  age: number | null,
  sex: string,
  imported: boolean,
) {
  return !imported && age !== null && age >= 50 && age <= 54 && sex === "Female"
    ? illustrativePeers[id]
    : undefined;
}
