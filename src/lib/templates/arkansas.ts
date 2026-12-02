// Arkansas deadline templates, kept as data.
//
// IMPORTANT: the day counts below are placeholders. They have NOT been
// checked against the current Arkansas Realtors Association contract forms.
// `daysConfirmed` stays false until a working Arkansas agent confirms them.
// The seed script loads these into the DeadlineTemplate tables, where they
// can be edited per deal or per template.
//
// Known Arkansas facts (AREC regulations), for reference:
// - Earnest money deposited within 3 business days of both parties signing
//   (Reg. 10.8(g)(1)).
// - Records kept for 3 years (Reg. 10.7(b)(3)).

export type TemplateStepData = {
  key: string;
  name: string;
  stage: string;
  anchor: "EFFECTIVE" | "CLOSING" | "NONE";
  offsetDays: number | null;
  owner: "BUYER_SIDE" | "LISTING_SIDE" | "LENDER" | "TITLE" | "BOTH";
  tip?: string;
  listingTip?: string;
  documents: string[];
};

export type TemplateData = {
  key: string;
  name: string;
  state: string;
  kind: "PURCHASE" | "LISTING";
  description: string;
  daysConfirmed: boolean;
  steps: TemplateStepData[];
};

export const ARKANSAS_PURCHASE: TemplateData = {
  key: "ar-purchase-v1",
  name: "Arkansas purchase (default)",
  state: "AR",
  kind: "PURCHASE",
  description:
    "Contract-to-close steps for a standard Arkansas residential resale. Day counts are unconfirmed placeholders.",
  daysConfirmed: false,
  steps: [
    {
      key: "earnest",
      name: "Earnest money delivered",
      stage: "UNDER_CONTRACT",
      anchor: "EFFECTIVE",
      offsetDays: 3,
      owner: "BUYER_SIDE",
      tip: "The buyer's good-faith deposit goes to the title company. Get a receipt; a late deposit can put the contract at risk.",
      listingTip:
        "Confirm with title that the deposit actually arrived. If it is late, tell your seller what their options are.",
      documents: ["Signed purchase contract", "Agency disclosure", "Earnest money receipt"],
    },
    {
      key: "inspection",
      name: "Inspection done",
      stage: "INSPECTION",
      anchor: "EFFECTIVE",
      offsetDays: 5,
      owner: "BUYER_SIDE",
      tip: "Attend the end of the inspection if you can, so you hear the big issues first-hand.",
      listingTip: "Make sure the seller leaves utilities on and the attic and crawlspace reachable.",
      documents: ["Inspection report"],
    },
    {
      key: "inspection-end",
      name: "Inspection period ends",
      stage: "INSPECTION",
      anchor: "EFFECTIVE",
      offsetDays: 10,
      owner: "BUYER_SIDE",
      tip: "After this date the buyer usually loses the right to back out over repairs. Never let it pass quietly.",
      listingTip: "Once it passes without a request, your seller is much safer. Note the date for them.",
      documents: [],
    },
    {
      key: "repairs",
      name: "Repair request answered",
      stage: "INSPECTION",
      anchor: "EFFECTIVE",
      offsetDays: 13,
      owner: "LISTING_SIDE",
      tip: "The seller agrees, refuses or counters. Get the answer signed, not just emailed.",
      listingTip:
        "Your seller decides: agree, refuse or counter. Walk them through the cost of each before they answer.",
      documents: ["Repair amendment, signed by both"],
    },
    {
      key: "appraisal",
      name: "Appraisal complete",
      stage: "APPRAISAL_LOAN",
      anchor: "EFFECTIVE",
      offsetDays: 18,
      owner: "LENDER",
      tip: "Ask the lender for the value the day it lands. A low number needs a plan within days.",
      documents: ["Appraisal report"],
    },
    {
      key: "title",
      name: "Title commitment received",
      stage: "APPRAISAL_LOAN",
      anchor: "EFFECTIVE",
      offsetDays: 20,
      owner: "TITLE",
      tip: "Shows liens or ownership problems. Read it for anything that must be cleared before closing.",
      documents: ["Title commitment", "Survey"],
    },
    {
      key: "loan",
      name: "Final loan approval",
      stage: "APPRAISAL_LOAN",
      anchor: "CLOSING",
      offsetDays: -7,
      owner: "LENDER",
      tip: "Remind the buyer not to open new credit or change jobs until after closing.",
      documents: ["Clear-to-close letter"],
    },
    {
      key: "walkthrough",
      name: "Final walkthrough",
      stage: "CLEAR_TO_CLOSE",
      anchor: "CLOSING",
      offsetDays: -1,
      owner: "BUYER_SIDE",
      tip: "Check that agreed repairs are done and nothing was removed. Bring the repair agreement.",
      listingTip: "Have the seller leave receipts for agreed repairs on the counter.",
      documents: ["Walkthrough form"],
    },
    {
      key: "closing",
      name: "Closing",
      stage: "CLEAR_TO_CLOSE",
      anchor: "CLOSING",
      offsetDays: 0,
      owner: "BOTH",
      tip: "Confirm the wire landed and have a small closing gift ready.",
      documents: ["Closing disclosure", "Settlement statement"],
    },
  ],
};

export const ARKANSAS_LISTING: TemplateData = {
  key: "ar-listing-v1",
  name: "Arkansas listing prep (default)",
  state: "AR",
  kind: "LISTING",
  description: "Steps to get a listing live, before any contract. Undated until the agent sets them.",
  daysConfirmed: false,
  steps: [
    {
      key: "listing-paperwork",
      name: "Seller paperwork signed",
      stage: "PRE_CONTRACT",
      anchor: "NONE",
      offsetDays: null,
      owner: "LISTING_SIDE",
      tip: "Get disclosures before the listing goes live, not after the first offer.",
      documents: ["Listing agreement", "Seller property disclosure", "Lead-based paint disclosure (pre-1978 homes)"],
    },
    {
      key: "listing-live",
      name: "Listing goes live",
      stage: "PRE_CONTRACT",
      anchor: "NONE",
      offsetDays: null,
      owner: "LISTING_SIDE",
      documents: ["Listing photos", "MLS input sheet"],
    },
  ],
};

export const ARKANSAS_TEMPLATES = [ARKANSAS_PURCHASE, ARKANSAS_LISTING];
