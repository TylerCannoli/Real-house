import { describe, expect, it } from "vitest";
import {
  canChangeFileVisibility,
  canSeeFile,
  canSeeMessage,
  canSeeSidePrivate,
  defaultFileVisibility,
  type Viewer,
} from "./visibility";

const buyerAgent: Viewer = { userId: "ba", role: "BUYER_AGENT", sideId: "buy" };
const listingAgent: Viewer = { userId: "la", role: "LISTING_AGENT", sideId: "list" };
const buyer: Viewer = { userId: "b", role: "BUYER", sideId: "buy" };
const seller: Viewer = { userId: "s", role: "SELLER", sideId: "list" };
const lender: Viewer = { userId: "l", role: "LENDER", sideId: null };

describe("side-private data (commission, notes)", () => {
  it("is visible only to the agent on that side", () => {
    expect(canSeeSidePrivate(buyerAgent, "buy")).toBe(true);
    expect(canSeeSidePrivate(listingAgent, "buy")).toBe(false);
    expect(canSeeSidePrivate(buyer, "buy")).toBe(false);
    expect(canSeeSidePrivate(lender, "buy")).toBe(false);
  });
});

describe("client uploads", () => {
  const upload = { uploaderId: "b", sideId: "buy", visibility: defaultFileVisibility(buyer) };

  it("default to their own agent first", () => {
    expect(upload.visibility).toBe("OWN_AGENT");
    expect(canSeeFile(buyer, upload)).toBe(true);
    expect(canSeeFile(buyerAgent, upload)).toBe(true);
    expect(canSeeFile(listingAgent, upload)).toBe(false);
    expect(canSeeFile(seller, upload)).toBe(false);
    expect(canSeeFile(lender, upload)).toBe(false);
  });

  it("can only be widened by that client's agent", () => {
    expect(canChangeFileVisibility(buyerAgent, upload)).toBe(true);
    expect(canChangeFileVisibility(listingAgent, upload)).toBe(false);
    expect(canChangeFileVisibility(buyer, upload)).toBe(false);
  });

  it("are visible to the other side once shared with everyone", () => {
    const shared = { ...upload, visibility: "EVERYONE" };
    expect(canSeeFile(seller, shared)).toBe(true);
    expect(canSeeFile(lender, shared)).toBe(true);
  });
});

describe("agent files", () => {
  it("agents-only files hide from clients and partners", () => {
    const f = { uploaderId: "la", sideId: "list", visibility: "AGENTS" };
    expect(canSeeFile(buyerAgent, f)).toBe(true);
    expect(canSeeFile(buyer, f)).toBe(false);
    expect(canSeeFile(seller, f)).toBe(false);
    expect(canSeeFile(lender, f)).toBe(false);
  });

  it("side files stay on one side", () => {
    const f = { uploaderId: "ba", sideId: "buy", visibility: "SIDE" };
    expect(canSeeFile(buyer, f)).toBe(true);
    expect(canSeeFile(listingAgent, f)).toBe(false);
    expect(canSeeFile(seller, f)).toBe(false);
  });
});

describe("messages", () => {
  it("agents-only messages hide from clients", () => {
    const m = { authorId: "la", visibility: "AGENTS" };
    expect(canSeeMessage(buyerAgent, m)).toBe(true);
    expect(canSeeMessage(buyer, m)).toBe(false);
    expect(canSeeMessage(listingAgent, m)).toBe(true);
  });

  it("everyone messages reach everyone", () => {
    const m = { authorId: "b", visibility: "EVERYONE" };
    expect([buyerAgent, listingAgent, buyer, seller, lender].every((v) => canSeeMessage(v, m))).toBe(true);
  });
});
