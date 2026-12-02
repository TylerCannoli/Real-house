// Read models for pages. Every function takes the viewer and applies the
// rules in visibility.ts, so pages never receive data the viewer shouldn't see.

import { prisma } from "./db";
import { bucketFor, daysBetween, startOfDay, type Bucket } from "./dates";
import { ROLE_LABEL, SIDE_LABEL, stageIndex, stageLabel, type MemberRole, type SideKey } from "./domain";
import {
  canChangeFileVisibility,
  canSeeFile,
  canSeeMessage,
  canSeeSidePrivate,
  isAgent,
  isClient,
  type Viewer,
} from "./visibility";

export type AgendaItem = {
  milestoneId: string;
  name: string;
  dueDate: string;
  daysFromToday: number;
  dateConfirmed: boolean;
  bucket: Bucket;
  dealId: string;
  dealAddress: string;
  dealClients: string;
  stageLabel: string;
  shared: boolean;
};

export type DealCardData = {
  id: string;
  address: string;
  city: string;
  stage: string;
  stageStep: number;
  side: SideKey;
  clients: string;
  sharedWith: string | null;
  people: { name: string; invited: boolean }[];
  next: { name: string; dueDate: string | null; daysFromToday: number | null } | null;
  closed: boolean;
};

function viewerFor(
  userId: string,
  members: { userId: string; role: string; sideId: string | null }[],
): Viewer | null {
  const m = members.find((x) => x.userId === userId);
  return m ? { userId, role: m.role as MemberRole, sideId: m.sideId } : null;
}

function clientNames(members: { role: string; sideId: string | null; user: { name: string } }[], sideId: string | null) {
  const names = members.filter((m) => (m.role === "BUYER" || m.role === "SELLER") && m.sideId === sideId).map((m) => m.user.name);
  return joinNames(names);
}

/** "Maya and Jordan Ellis", "Sam Ortiz", "A, B and C". */
export function joinNames(names: string[]): string {
  if (names.length === 0) return "No client yet";
  if (names.length === 2) {
    const [a, b] = names.map((n) => n.split(" "));
    if (a.length > 1 && b.length > 1 && a.at(-1) === b.at(-1)) return `${a.slice(0, -1).join(" ")} and ${b.join(" ")}`;
    return `${names[0]} and ${names[1]}`;
  }
  if (names.length > 2) return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  return names[0];
}

export async function getHome(userId: string, now: Date = new Date()) {
  const today = startOfDay(now);
  const deals = await prisma.deal.findMany({
    where: { members: { some: { userId } } },
    include: {
      members: { include: { user: { select: { name: true } } } },
      milestones: { orderBy: [{ dueDate: "asc" }, { sortOrder: "asc" }] },
    },
    orderBy: { closingDate: "asc" },
  });

  const agenda: AgendaItem[] = [];
  const cards: DealCardData[] = [];

  for (const d of deals) {
    const viewer = viewerFor(userId, d.members);
    if (!viewer) continue;
    const mySide = d.members.find((m) => m.userId === userId)!;
    const clients = clientNames(d.members, mySide.sideId);
    const otherAgent = d.members.find((m) => isAgent({ userId: m.userId, role: m.role as MemberRole, sideId: m.sideId }) && m.userId !== userId);
    const closed = d.stage === "CLOSED";

    const open = d.milestones.filter((m) => !m.completedAt);
    if (!closed) {
      for (const m of open) {
        if (!m.dueDate) continue;
        const bucket = bucketFor(m.dueDate, today);
        if (bucket === "later" || bucket === "none") continue;
        agenda.push({
          milestoneId: m.id,
          name: m.name,
          dueDate: m.dueDate.toISOString(),
          daysFromToday: daysBetween(today, m.dueDate),
          dateConfirmed: m.dateConfirmed,
          bucket,
          dealId: d.id,
          dealAddress: d.address,
          dealClients: clients,
          stageLabel: stageLabel(d.stage),
          shared: !!otherAgent,
        });
      }
    }

    const next = open.find((m) => m.dueDate) ?? open[0] ?? null;
    cards.push({
      id: d.id,
      address: d.address,
      city: d.city,
      stage: d.stage,
      stageStep: stageIndex(d.stage),
      side: (mySide.role === "LISTING_AGENT" ? "LISTING" : "BUYER") as SideKey,
      clients,
      sharedWith: otherAgent?.user.name ?? null,
      people: d.members.map((m) => ({ name: m.user.name, invited: m.status === "INVITED" })),
      next: next
        ? {
            name: next.name,
            dueDate: next.dueDate?.toISOString() ?? null,
            daysFromToday: next.dueDate ? daysBetween(today, next.dueDate) : null,
          }
        : null,
      closed,
    });
  }

  agenda.sort((a, b) => a.daysFromToday - b.daysFromToday);
  cards.sort((a, b) => Number(a.closed) - Number(b.closed));
  return {
    overdue: agenda.filter((a) => a.bucket === "overdue"),
    today: agenda.filter((a) => a.bucket === "today"),
    week: agenda.filter((a) => a.bucket === "week"),
    cards,
  };
}


export type DealPanelData = NonNullable<Awaited<ReturnType<typeof getDealForViewer>>>;

/** Everything the deal panel shows, filtered for this viewer. Null if they're not on the deal. */
export async function getDealForViewer(dealId: string, userId: string, now: Date = new Date()) {
  const today = startOfDay(now);
  const d = await prisma.deal.findUnique({
    where: { id: dealId },
    include: {
      template: { select: { name: true, daysConfirmed: true } },
      members: { include: { user: true }, orderBy: { invitedAt: "asc" } },
      sides: { include: { agent: { select: { name: true } }, notes: { orderBy: { createdAt: "desc" } } } },
      milestones: { include: { documents: { orderBy: { sortOrder: "asc" } } }, orderBy: [{ sortOrder: "asc" }] },
      files: { include: { uploader: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      messages: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!d) return null;
  const viewer = viewerFor(userId, d.members);
  if (!viewer) return null;

  const mySide = d.sides.find((s) => s.id === viewer.sideId) ?? null;
  const agentView = isAgent(viewer);
  const sideLabel = (sideId: string | null) => {
    const s = d.sides.find((x) => x.id === sideId);
    return s ? SIDE_LABEL[s.side as SideKey] : null;
  };

  return {
    id: d.id,
    code: d.code,
    address: d.address,
    city: d.city,
    state: d.state,
    zip: d.zip,
    mlsNumber: d.mlsNumber,
    price: d.price,
    stage: d.stage,
    stageStep: stageIndex(d.stage),
    effectiveDate: d.effectiveDate?.toISOString() ?? null,
    closingDate: d.closingDate?.toISOString() ?? null,
    template: d.template ? { name: d.template.name, daysConfirmed: d.template.daysConfirmed } : null,
    viewer: { role: viewer.role, roleLabel: ROLE_LABEL[viewer.role], isAgent: agentView, isClient: isClient(viewer) },
    mySide: mySide ? (mySide.side as SideKey) : null,
    // Only the viewer's own side, and only if they're its agent.
    privateInfo:
      mySide && canSeeSidePrivate(viewer, mySide.id)
        ? {
            commissionBps: mySide.commissionBps,
            agentSplitBps: mySide.agentSplitBps,
            notes: mySide.notes.map((n) => ({ id: n.id, body: n.body, createdAt: n.createdAt.toISOString() })),
          }
        : null,
    otherAgent: (() => {
      const other = d.sides.find((s) => s.id !== viewer.sideId && s.agent);
      return other ? { name: other.agent!.name, side: other.side as SideKey } : null;
    })(),
    milestones: d.milestones
      .filter((m) => agentView || m.visibleToClients)
      .map((m) => ({
        id: m.id,
        key: m.key,
        name: m.name,
        stage: m.stage,
        owner: m.owner,
        tip: mySide?.side === "LISTING" && m.listingTip ? m.listingTip : m.tip,
        dueDate: m.dueDate?.toISOString() ?? null,
        daysFromToday: m.dueDate ? daysBetween(today, m.dueDate) : null,
        dateConfirmed: m.dateConfirmed,
        dateEdited: m.dateEdited,
        done: !!m.completedAt,
        documents: m.documents
          .filter((doc) => agentView || doc.visibility === "EVERYONE")
          .map((doc) => ({ id: doc.id, name: doc.name, received: doc.received, visibility: doc.visibility })),
      })),
    members: d.members.map((m) => ({
      id: m.id,
      name: m.user.name,
      // The other side's clients are reached through their own agent, so
      // their contact details aren't shown here.
      email: AGENT_ROLE_SET.has(m.role) || m.sideId === null || m.sideId === viewer.sideId ? m.user.email : null,
      role: m.role,
      roleLabel: ROLE_LABEL[m.role as MemberRole] ?? m.role,
      company: m.user.brokerage,
      status: m.status,
      isYou: m.userId === userId,
      onYourSide: m.sideId != null && m.sideId === viewer.sideId,
    })),
    files: d.files
      .filter((f) => canSeeFile(viewer, f))
      .map((f) => ({
        id: f.id,
        name: f.name,
        folder: f.folder,
        uploader: f.uploader.name,
        visibility: f.visibility,
        sideLabel: sideLabel(f.sideId),
        canShare: canChangeFileVisibility(viewer, f),
        createdAt: f.createdAt.toISOString(),
      })),
    messages: d.messages
      .filter((m) => canSeeMessage(viewer, m))
      .map((m) => ({
        id: m.id,
        author: m.author.name,
        isYou: m.authorId === userId,
        body: m.body,
        visibility: m.visibility,
        createdAt: m.createdAt.toISOString(),
      })),
  };
}

const AGENT_ROLE_SET = new Set(["BUYER_AGENT", "LISTING_AGENT"]);
