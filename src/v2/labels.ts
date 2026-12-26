export const biomarkerLabels = {
  "blood-tests": "Biochemical markers",
  dexa: "Physical markers (Body Composition)",
  "vo2-max": "Functional markers (VO2Max)",
};

export const v2GroupTitles: Record<string, string> = {
  "/v2/membership": "Become a member",
  "/v2/stack": "Your Pillars of Health",
  "/v2/my-health": "Your Biomarkers",
  "/v2/my-health/blood-tests": biomarkerLabels["blood-tests"],
  "/v2/my-health/dexa": biomarkerLabels.dexa,
  "/v2/my-health/vo2-max": biomarkerLabels["vo2-max"],
  "/v2/resources": "Healthy Living Resources",
  "/v2/resources/testing": "Local Health Testing",
  "/v2/learn": "Health Library",
  "/v2/find-care": "Care Directory",
};
