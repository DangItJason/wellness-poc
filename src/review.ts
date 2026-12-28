// The host sets this attribute before a pane loads. It survives client-side
// routing and reloads without putting review state in shareable URLs.
const reviewPrefix = "panacea-compare:";
const pane = window.frameElement?.getAttribute("data-review-pane");
export const isReviewPane = () => pane === "v2" || pane === "v3";

export function reviewKey(key: string) {
  return isReviewPane() ? reviewPrefix + pane + ":" + key : key;
}

export function reviewStorage(session = false) {
  // A review's saved items and style must also stay in this tab.
  return session || isReviewPane() ? sessionStorage : localStorage;
}

export function clearReviewData() {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(reviewPrefix)) sessionStorage.removeItem(key);
    }
  } catch {
    // Remounting the panes still resets in-memory state if storage is blocked.
  }
}
