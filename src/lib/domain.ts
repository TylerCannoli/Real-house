// Allowed values for string fields in prisma/schema.prisma, plus the
// human labels the app shows. Keep these in one place.

export const STAGES = [
  {
    key: "PRE_CONTRACT",
    label: "Pre-contract",
    tip: "Buyers: get pre-approved and agree on must-haves. Sellers: sign the listing agreement, collect disclosures, and price from recent sales.",
  },
  {
    key: "UNDER_CONTRACT",
    label: "Under contract",
    tip: "The offer is accepted and the clock starts. Most deadlines count from the effective date, so send the signed contract to the lender, title company and your broker the same day.",
  },
  {
    key: "INSPECTION",
    label: "Inspection",
    tip: "The buyer's window to find problems. Book the inspector right away; the period is short. Repair requests must be in writing before it ends.",
  },
  {
    key: "APPRAISAL_LOAN",
    label: "Appraisal & loan",
    tip: "The lender checks the home is worth the price. If the appraisal comes in low, the price is renegotiated or the buyer covers the gap.",
  },
  {
    key: "CLEAR_TO_CLOSE",
    label: "Clear to close",
    tip: "The loan is approved. Confirm the closing time with title, and tell the buyer to verify wiring instructions by phone, because wire fraud targets closings.",
  },
  {
    key: "CLOSED",
    label: "Closed",
    tip: "Keys handed over. Send a thank-you, ask for a review, and set a reminder for the one-year home anniversary.",
  },
] as const;

export type StageKey = (typeof STAGES)[number]["key"];

export function stageIndex(key: string): number {
  const i = STAGES.findIndex((s) => s.key === key);
  return i < 0 ? 0 : i;
}

export function stageLabel(key: string): string {
  return STAGES[stageIndex(key)].label;
}

export type SideKey = "BUYER" | "LISTING";
export const SIDE_LABEL: Record<SideKey, string> = {
  BUYER: "Buyer side",
  LISTING: "Listing side",
};

export type MemberRole =
  | "BUYER_AGENT"
  | "LISTING_AGENT"
  | "BUYER"
  | "SELLER"
  | "LENDER"
  | "TITLE"
  | "INSPECTOR";

export const ROLE_LABEL: Record<MemberRole, string> = {
  BUYER_AGENT: "Buyer's agent",
  LISTING_AGENT: "Listing agent",
  BUYER: "Buyer",
  SELLER: "Seller",
  LENDER: "Lender",
  TITLE: "Title company",
  INSPECTOR: "Inspector",
};

export const AGENT_ROLES: MemberRole[] = ["BUYER_AGENT", "LISTING_AGENT"];
export const CLIENT_ROLES: MemberRole[] = ["BUYER", "SELLER"];

export type FileVisibility = "OWN_AGENT" | "SIDE" | "AGENTS" | "EVERYONE";
export type MessageVisibility = "EVERYONE" | "AGENTS";
