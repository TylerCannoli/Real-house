// Seed data: made-up deals, people and numbers around Northwest Arkansas.
// Dates are relative to the day you run the seed, so the home page always
// has something overdue, due today and due this week.
//
// Run: npm run db:seed   (or npm run db:reset to wipe and reseed)

import { PrismaClient } from "@prisma/client";
import { addDays, startOfDay } from "../src/lib/dates";
import { draftMilestones } from "../src/lib/milestones";
import { ARKANSAS_LISTING, ARKANSAS_PURCHASE, ARKANSAS_TEMPLATES } from "../src/lib/templates/arkansas";

const prisma = new PrismaClient();
const today = startOfDay(new Date());
const day = (n: number) => addDays(today, n);

type Person = { name: string; email: string; kind?: string; brokerage?: string };

type SeedDeal = {
  code: string;
  address: string;
  city: string;
  zip: string;
  /** Taylor's side on this deal. */
  side: "BUYER" | "LISTING";
  clients: string[];
  price: number | null;
  stage: string;
  /** Effective date and closing date as days from today. */
  effective?: number;
  closing?: number;
  /** Steps with confirmed dates. Others are "proposed from template". */
  confirmed?: string[] | "all";
  /** Past-due steps that are still open. */
  late?: string[];
  /** The other agent, if they joined this deal. */
  otherAgent?: { name: string; email: string; brokerage: string; clients: string[] };
  /** Pre-contract listing tasks with dates relative to today. */
  prepDates?: Record<string, number>;
  messages?: { by: string; daysAgo: number; body: string; visibility?: "EVERYONE" | "AGENTS" }[];
  note?: string;
  files?: { name: string; folder: string; by: string; visibility: string; daysAgo: number }[];
};

const TAYLOR: Person = {
  name: "Taylor Brooks",
  email: "taylor.brooks@example.com",
  brokerage: "Ozark Ridge Realty",
};
const LENDER: Person = { name: "Kim Hale", email: "kim.hale@example.com", kind: "PARTNER", brokerage: "Ozark Home Lending" };
const TITLE: Person = { name: "Northwest Title", email: "closings@example.com", kind: "PARTNER" };

const DEALS: SeedDeal[] = [
  {
    code: "PRS-482",
    address: "1408 W Persimmon St",
    city: "Fayetteville",
    zip: "72704",
    side: "BUYER",
    clients: ["Maya Ellis", "Jordan Ellis"],
    price: 342000,
    stage: "INSPECTION",
    effective: -7,
    closing: 23,
    confirmed: ["earnest", "inspection", "inspection-end", "closing"],
    otherAgent: { name: "Jess Coleman", email: "jess.coleman@example.com", brokerage: "Ozark Peak Realty", clients: ["Diane Foster"] },
    messages: [
      { by: "Maya Ellis", daysAgo: 1, body: "The inspector found a small roof leak over the garage. Can we ask the seller to fix it?" },
      { by: "Jess Coleman", daysAgo: 1, body: "Seller is open to fixing the roof. Send the repair request when you're ready.", visibility: "AGENTS" },
      { by: "Taylor Brooks", daysAgo: 0, body: "Repair request is drafted. Maya and Jordan, please sign it by tomorrow so we're well inside the inspection period." },
    ],
    note: "Maya is nervous about the roof. Call her after the seller answers, don't just email.",
    files: [
      { name: "Purchase contract (signed).pdf", folder: "Contracts", by: "Taylor Brooks", visibility: "EVERYONE", daysAgo: 7 },
      { name: "Inspection report.pdf", folder: "Inspection", by: "Taylor Brooks", visibility: "EVERYONE", daysAgo: 1 },
      { name: "Roof leak photos.zip", folder: "Inspection", by: "Maya Ellis", visibility: "OWN_AGENT", daysAgo: 0 },
    ],
  },
  {
    code: "CRS-217",
    address: "1820 N Crossover Rd",
    city: "Fayetteville",
    zip: "72703",
    side: "LISTING",
    clients: ["Ruth Alvarez"],
    price: 389000,
    stage: "APPRAISAL_LOAN",
    effective: -16,
    closing: 14,
    confirmed: ["earnest", "inspection", "inspection-end", "repairs", "appraisal", "title", "closing"],
    otherAgent: { name: "Devin Price", email: "devin.price@example.com", brokerage: "Arkansas Home Group", clients: ["Owen Hart", "Lily Hart"] },
    messages: [
      { by: "Devin Price", daysAgo: 2, body: "Lender says the appraisal is scheduled for Wednesday morning." },
      { by: "Ruth Alvarez", daysAgo: 1, body: "Should I be home for the appraiser?" },
      { by: "Taylor Brooks", daysAgo: 1, body: "No need, Ruth. I'll let them in and stay for the visit." },
    ],
    files: [
      { name: "Repair amendment (signed).pdf", folder: "Contracts", by: "Taylor Brooks", visibility: "EVERYONE", daysAgo: 4 },
      { name: "Seller net sheet.pdf", folder: "General", by: "Taylor Brooks", visibility: "SIDE", daysAgo: 10 },
    ],
  },
  {
    code: "OAK-905",
    address: "22 Oak Hollow Dr",
    city: "Bentonville",
    zip: "72712",
    side: "BUYER",
    clients: ["Sam Ortiz"],
    price: 418500,
    stage: "APPRAISAL_LOAN",
    effective: -19,
    closing: 10,
    confirmed: ["earnest", "inspection", "inspection-end", "repairs", "appraisal", "closing"],
    late: ["appraisal"],
    messages: [{ by: "Sam Ortiz", daysAgo: 1, body: "Any word on the appraisal? I haven't heard from the lender." }],
    note: "Appraisal is late. Lender blamed a backlog. Ask Kim for a firm date Monday.",
  },
  {
    code: "CLF-336",
    address: "3119 Cliffside Ln",
    city: "Springdale",
    zip: "72762",
    side: "BUYER",
    clients: ["Priya Nair"],
    price: 289900,
    stage: "CLEAR_TO_CLOSE",
    effective: -29,
    closing: 2,
    confirmed: "all",
  },
  {
    code: "ELM-718",
    address: "515 N Elm St",
    city: "Rogers",
    zip: "72756",
    side: "LISTING",
    clients: ["Marcus Bell"],
    price: 265000,
    stage: "INSPECTION",
    effective: -10,
    closing: 20,
    confirmed: ["earnest", "inspection", "inspection-end"],
  },
  {
    code: "GRL-640",
    address: "48 Garland Ave",
    city: "Fayetteville",
    zip: "72701",
    side: "BUYER",
    clients: ["Chris Webb", "Dana Webb"],
    price: 224000,
    stage: "UNDER_CONTRACT",
    effective: -1,
    closing: 32,
    confirmed: ["earnest"],
  },
  {
    code: "SNB-153",
    address: "77 Sunbridge Dr",
    city: "Fayetteville",
    zip: "72703",
    side: "LISTING",
    clients: ["Grace Kim"],
    price: 375000,
    stage: "PRE_CONTRACT",
    prepDates: { "listing-paperwork": 0, "listing-live": 3 },
  },
  {
    code: "RDG-271",
    address: "260 Ridgeview Dr",
    city: "Siloam Springs",
    zip: "72761",
    side: "BUYER",
    clients: ["Ana Reyes", "Tom Reyes"],
    price: 198000,
    stage: "CLOSED",
    effective: -41,
    closing: -11,
    confirmed: "all",
  },
];

const emailFor = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, ".") + "@example.com";

async function upsertUser(p: Person) {
  return prisma.user.upsert({
    where: { email: p.email },
    update: {},
    create: { name: p.name, email: p.email, kind: p.kind ?? "AGENT", brokerage: p.brokerage },
  });
}

async function main() {
  // Start clean so the seed can be re-run.
  await prisma.$transaction([
    prisma.privateNote.deleteMany(),
    prisma.message.deleteMany(),
    prisma.dealFile.deleteMany(),
    prisma.documentItem.deleteMany(),
    prisma.milestone.deleteMany(),
    prisma.dealMember.deleteMany(),
    prisma.dealSide.deleteMany(),
    prisma.deal.deleteMany(),
    prisma.templateStep.deleteMany(),
    prisma.deadlineTemplate.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const templates: Record<string, string> = {};
  for (const t of ARKANSAS_TEMPLATES) {
    const row = await prisma.deadlineTemplate.create({
      data: {
        key: t.key,
        name: t.name,
        state: t.state,
        kind: t.kind,
        description: t.description,
        daysConfirmed: t.daysConfirmed,
        steps: {
          create: t.steps.map((s, i) => ({
            key: s.key,
            name: s.name,
            stage: s.stage,
            sortOrder: i,
            anchor: s.anchor,
            offsetDays: s.offsetDays,
            owner: s.owner,
            tip: s.tip,
            listingTip: s.listingTip,
            documents: s.documents.join("\n"),
          })),
        },
      },
    });
    templates[t.key] = row.id;
  }

  const taylor = await upsertUser(TAYLOR);
  const lender = await upsertUser(LENDER);
  const title = await upsertUser(TITLE);

  for (const d of DEALS) {
    const preContract = d.stage === "PRE_CONTRACT";
    const template = preContract ? ARKANSAS_LISTING : ARKANSAS_PURCHASE;
    const effectiveDate = d.effective != null ? day(d.effective) : null;
    const closingDate = d.closing != null ? day(d.closing) : null;

    const deal = await prisma.deal.create({
      data: {
        code: d.code,
        address: d.address,
        city: d.city,
        zip: d.zip,
        price: d.price,
        stage: d.stage,
        effectiveDate,
        closingDate,
        templateId: templates[template.key],
        createdById: taylor.id,
      },
    });

    // Taylor's side.
    const mySide = await prisma.dealSide.create({
      data: { dealId: deal.id, side: d.side, agentId: taylor.id, commissionBps: 300, agentSplitBps: 7000 },
    });
    await prisma.dealMember.create({
      data: {
        dealId: deal.id,
        userId: taylor.id,
        sideId: mySide.id,
        role: d.side === "BUYER" ? "BUYER_AGENT" : "LISTING_AGENT",
        status: "JOINED",
        joinedAt: effectiveDate ?? today,
      },
    });

    const people: Record<string, string> = { [TAYLOR.name]: taylor.id };
    const clientRole = d.side === "BUYER" ? "BUYER" : "SELLER";
    for (const [i, name] of d.clients.entries()) {
      const u = await upsertUser({ name, email: emailFor(name), kind: "CLIENT" });
      people[name] = u.id;
      await prisma.dealMember.create({
        data: {
          dealId: deal.id,
          userId: u.id,
          sideId: mySide.id,
          role: clientRole,
          // Second client on a deal hasn't accepted the invite yet.
          status: i === 0 ? "JOINED" : "INVITED",
          joinedAt: i === 0 ? today : null,
        },
      });
    }

    // The other agent, when they've joined RealHouse.
    if (d.otherAgent) {
      const otherSideKey = d.side === "BUYER" ? "LISTING" : "BUYER";
      const other = await upsertUser({ name: d.otherAgent.name, email: d.otherAgent.email, brokerage: d.otherAgent.brokerage });
      people[other.name] = other.id;
      const otherSide = await prisma.dealSide.create({
        data: { dealId: deal.id, side: otherSideKey, agentId: other.id, commissionBps: 270, agentSplitBps: 8000 },
      });
      await prisma.dealMember.create({
        data: {
          dealId: deal.id,
          userId: other.id,
          sideId: otherSide.id,
          role: otherSideKey === "BUYER" ? "BUYER_AGENT" : "LISTING_AGENT",
          status: "JOINED",
          joinedAt: today,
        },
      });
      await prisma.privateNote.create({
        data: { sideId: otherSide.id, authorId: other.id, body: "Private to the other agent. Taylor should never see this." },
      });
      for (const name of d.otherAgent.clients) {
        const u = await upsertUser({ name, email: emailFor(name), kind: "CLIENT" });
        people[name] = u.id;
        await prisma.dealMember.create({
          data: {
            dealId: deal.id,
            userId: u.id,
            sideId: otherSide.id,
            role: otherSideKey === "BUYER" ? "BUYER" : "SELLER",
            status: "JOINED",
            joinedAt: today,
          },
        });
      }
    }

    if (!preContract && d.stage !== "CLOSED") {
      await prisma.dealMember.create({ data: { dealId: deal.id, userId: lender.id, role: "LENDER", status: "JOINED", joinedAt: today } });
      await prisma.dealMember.create({ data: { dealId: deal.id, userId: title.id, role: "TITLE", status: "INVITED" } });
    }

    // Milestones and their document checklists.
    const drafts = draftMilestones(template.steps, { effectiveDate, closingDate });
    for (const m of drafts) {
      const due = preContract && d.prepDates?.[m.key] != null ? day(d.prepDates[m.key]) : m.dueDate;
      const isLate = d.late?.includes(m.key) ?? false;
      const done = d.stage === "CLOSED" || (!!due && due < today && !isLate);
      const confirmed = d.confirmed === "all" || (d.confirmed?.includes(m.key) ?? false) || preContract;
      await prisma.milestone.create({
        data: {
          dealId: deal.id,
          key: m.key,
          name: m.name,
          stage: m.stage,
          sortOrder: m.sortOrder,
          owner: m.owner,
          tip: m.tip,
          listingTip: m.listingTip,
          dueDate: due,
          dateConfirmed: confirmed,
          completedAt: done && due ? due : null,
          documents: {
            create: m.documents.map((name, i) => ({
              name,
              sortOrder: i,
              received: done,
              receivedAt: done ? due : null,
              visibility: /contract|amendment|disclosure|agreement/i.test(name) ? "EVERYONE" : "AGENTS",
            })),
          },
        },
      });
    }

    for (const msg of d.messages ?? []) {
      await prisma.message.create({
        data: {
          dealId: deal.id,
          authorId: people[msg.by],
          body: msg.body,
          visibility: msg.visibility ?? "EVERYONE",
          createdAt: addDays(today, -msg.daysAgo),
        },
      });
    }

    for (const f of d.files ?? []) {
      const uploaderId = people[f.by];
      const member = await prisma.dealMember.findUnique({ where: { dealId_userId: { dealId: deal.id, userId: uploaderId } } });
      await prisma.dealFile.create({
        data: {
          dealId: deal.id,
          uploaderId,
          sideId: member?.sideId ?? null,
          name: f.name,
          folder: f.folder,
          visibility: f.visibility,
          createdAt: addDays(today, -f.daysAgo),
        },
      });
    }

    if (d.note) {
      await prisma.privateNote.create({ data: { sideId: mySide.id, authorId: taylor.id, body: d.note } });
    }
  }

  const count = await prisma.deal.count();
  console.log(`Seeded ${count} deals for ${TAYLOR.name}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
