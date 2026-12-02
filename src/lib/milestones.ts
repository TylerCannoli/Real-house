import { computeDueDate } from "./dates";
import type { TemplateStepData } from "./templates/arkansas";

export type MilestoneDraft = {
  key: string;
  name: string;
  stage: string;
  sortOrder: number;
  owner: string;
  tip: string | null;
  listingTip: string | null;
  dueDate: Date | null;
  documents: string[];
};

/** Turn template steps into dated milestones for a new deal. */
export function draftMilestones(
  steps: TemplateStepData[],
  dates: { effectiveDate: Date | null; closingDate: Date | null },
): MilestoneDraft[] {
  return steps.map((s, i) => ({
    key: s.key,
    name: s.name,
    stage: s.stage,
    sortOrder: i,
    owner: s.owner,
    tip: s.tip ?? null,
    listingTip: s.listingTip ?? null,
    dueDate: computeDueDate(s, dates),
    documents: s.documents,
  }));
}

/** Six-character join code like "PRS-482". Avoids look-alike letters. */
export function makeDealCode(seed: string, rand: () => number = Math.random): string {
  const letters = seed
    .toUpperCase()
    .replace(/[^A-HJ-NP-Z]/g, "")
    .slice(0, 3)
    .padEnd(3, "X");
  const digits = String(Math.floor(rand() * 900) + 100);
  return `${letters}-${digits}`;
}
