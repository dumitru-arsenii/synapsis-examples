export function now(): string {
  return new Date().toISOString();
}

export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export function mapOutcomeToFinalStatus(
  outcome: "auto_approved" | "manual_review" | "unsupported"
): "completed" | "manual_review" | "unsupported" {
  switch (outcome) {
    case "auto_approved":
      return "completed";
    case "manual_review":
      return "manual_review";
    case "unsupported":
      return "unsupported";
  }
}
