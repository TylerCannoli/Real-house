import Link from "next/link";
import { notFound } from "next/navigation";
import { AgendaBucket } from "@/components/AgendaBucket";
import { Avatar } from "@/components/Avatar";
import { DealCard } from "@/components/DealCard";
import { DealPanel } from "@/components/DealPanel";
import { Wordmark } from "@/components/Logo";
import { Sidebar } from "@/components/Sidebar";
import { formatLong } from "@/lib/dates";
import { getDealForViewer, getHome } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "buyer", label: "Buyer side" },
  { key: "listing", label: "Listings" },
  { key: "shared", label: "Shared" },
  { key: "closing", label: "Closing soon" },
] as const;

type SearchParams = Promise<{ deal?: string; filter?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { deal: dealId, filter = "all" } = await searchParams;
  const user = await getCurrentUser();
  const home = await getHome(user.id);
  const openDeal = dealId ? await getDealForViewer(dealId, user.id) : null;
  if (dealId && !openDeal) notFound();

  const active = home.cards.filter((c) => !c.closed).length;
  const needYou = home.overdue.length + home.today.length;
  const cards = home.cards.filter((c) => {
    if (filter === "buyer") return c.side === "BUYER";
    if (filter === "listing") return c.side === "LISTING";
    if (filter === "shared") return !!c.sharedWith;
    if (filter === "closing") return c.stage === "CLEAR_TO_CLOSE" || c.stage === "APPRAISAL_LOAN";
    return true;
  });
  const qs = (f: string) => (f === "all" ? "/#deals" : `/?filter=${f}#deals`);
  const closeHref = filter === "all" ? "/" : `/?filter=${filter}`;

  return (
    <div className="shell">
      <Sidebar />
      <main className="main">
        <div className="topbar">
          <Wordmark />
          <div className="who">
            <button className="btn solid" disabled title="Coming next">
              + New deal
            </button>
            <Avatar name={user.name} />
            <span>{user.name}</span>
          </div>
        </div>

        <div className="greet">
          <h1>{formatLong(new Date())}</h1>
          <p>
            {needYou === 0
              ? `Nothing needs you today across ${active} active deals.`
              : `${needYou} ${needYou === 1 ? "thing needs" : "things need"} you today across ${active} active deals.`}
          </p>
        </div>

        <div className="agenda">
          <AgendaBucket title="Overdue" tone="overdue" items={home.overdue} empty="Nothing overdue." />
          <AgendaBucket title="Today" items={home.today} empty="Nothing due today." />
          <AgendaBucket title="This week" items={home.week} empty="A quiet week ahead." />
        </div>

        <div className="deals-head" id="deals">
          <div>
            <h2 style={{ marginBottom: 2 }}>Your deals</h2>
            <span className="mute" style={{ fontSize: 14 }}>
              Open a deal to see its timeline, documents, people and updates.
            </span>
          </div>
          <nav className="filters" aria-label="Filter deals">
            {FILTERS.map((f) => (
              <Link key={f.key} href={qs(f.key)} aria-current={filter === f.key ? "true" : undefined}>
                {f.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="grid">
          {cards.map((c) => (
            <DealCard key={c.id} deal={c} filter={filter} />
          ))}
          {cards.length === 0 && <p className="mute">No deals match this filter.</p>}
        </div>
      </main>

      {openDeal && <DealPanel key={openDeal.id} deal={openDeal} closeHref={closeHref} />}
    </div>
  );
}
