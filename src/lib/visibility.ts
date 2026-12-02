// Who can see what on a shared deal. These rules are the heart of the
// "two agents, one deal" model, so they live here as plain functions with
// tests, and every query that returns deal data goes through them.
//
// Shared with everyone on the deal: address, stage, dates, milestones,
// document checklist status, "everyone" messages and files.
// Private to one agent: commission, brokerage split, private notes.
// Client uploads: start visible to the client and their own agent only.

import { AGENT_ROLES, type FileVisibility, type MemberRole, type MessageVisibility } from "./domain";

export type Viewer = {
  userId: string;
  role: MemberRole;
  /** The side this person belongs to. Null for lenders, title, inspectors. */
  sideId: string | null;
};

export function isAgent(v: Viewer): boolean {
  return AGENT_ROLES.includes(v.role);
}

export function isClient(v: Viewer): boolean {
  return v.role === "BUYER" || v.role === "SELLER";
}

/** Commission, split and private notes for one side. */
export function canSeeSidePrivate(v: Viewer, sideId: string): boolean {
  return isAgent(v) && v.sideId === sideId;
}

export function canSeeFile(
  v: Viewer,
  file: { uploaderId: string; sideId: string | null; visibility: FileVisibility | string },
): boolean {
  if (file.uploaderId === v.userId) return true;
  switch (file.visibility) {
    case "EVERYONE":
      return true;
    case "AGENTS":
      return isAgent(v);
    case "SIDE":
      return file.sideId != null && v.sideId === file.sideId;
    case "OWN_AGENT":
      return isAgent(v) && file.sideId != null && v.sideId === file.sideId;
    default:
      return false;
  }
}

/** Only the agent who owns the file's side decides who else sees it. */
export function canChangeFileVisibility(v: Viewer, file: { sideId: string | null }): boolean {
  return isAgent(v) && file.sideId != null && v.sideId === file.sideId;
}

/** A client's upload goes to their own agent first. */
export function defaultFileVisibility(v: Viewer): FileVisibility {
  if (isClient(v)) return "OWN_AGENT";
  if (isAgent(v)) return "SIDE";
  return "EVERYONE";
}

export function canSeeMessage(
  v: Viewer,
  msg: { authorId: string; visibility: MessageVisibility | string },
): boolean {
  if (msg.authorId === v.userId) return true;
  if (msg.visibility === "EVERYONE") return true;
  if (msg.visibility === "AGENTS") return isAgent(v);
  return false;
}

/** Clients only see message options that make sense for them. */
export function messageVisibilityOptions(v: Viewer): MessageVisibility[] {
  return isAgent(v) ? ["EVERYONE", "AGENTS"] : ["EVERYONE"];
}

export function fileVisibilityLabel(vis: string, sideLabel?: string): string {
  switch (vis) {
    case "EVERYONE":
      return "Everyone";
    case "AGENTS":
      return "Agents only";
    case "SIDE":
      return sideLabel ? `${sideLabel} only` : "Your side only";
    case "OWN_AGENT":
      return "Waiting for agent to share";
    default:
      return vis;
  }
}
