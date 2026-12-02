import Link from "next/link";
import { formatShort } from "@/lib/dates";
import { SIDE_LABEL, STAGES } from "@/lib/domain";
import type { DealCardData } from "@/lib/queries";
import { Avatar } from "./Avatar";

// Banner shifts from navy to teal as the deal moves toward closing.
function bannerStyle(step: number) {
  const pct = Math.round((step / (STAGES.length - 1)) * 100);
  return { background: `color-mix(in srgb, #0e7c72 ${pct}%, #14284b)` };
}

export function DealCard({ deal, filter = "all" }: { deal: DealCardData; filter?: string }) {
  const stage = STAGES[deal.stageStep]!;
  const hot = deal.next?.daysFromToday != null && deal.next.daysFromToday <= 0 && !deal.closed;
  return (
    <Link href={filter === "all" ? `/?deal=${deal.id}` : `/?filter=${filter}&deal=${deal.id}`} scroll={false} className={`card${deal.closed ? " closed" : ""}`}>
      <div className="ban" style={bannerStyle(deal.stageStep)}>
        <b>{stage.label}</b>
        <span>
          Step {deal.stageStep + 1} of {STAGES.length} · {SIDE_LABEL[deal.side]}
        </span>
        <div className="pg" style={{ width: `${((deal.stageStep + 1) / STAGES.length) * 100}%` }} />
      </div>
      <div className="bd">
        <div className="addr">{deal.address}</div>
        <div className="meta">
          {deal.city} · {deal.clients}
        </div>
        {deal.sharedWith && (
          <div>
            <span className="chip accent" style={{ marginLeft: 0 }}>
              Shared with {deal.sharedWith}
            </span>
          </div>
        )}
        <div className="avs">
          {deal.people.slice(0, 5).map((p) => (
            <Avatar key={p.name} name={p.name} pending={p.invited} />
          ))}
          <em>{deal.people.length} on this deal</em>
        </div>
        <div className={`next${hot ? " hot" : ""}`}>
          {deal.closed || !deal.next ? (
            "All steps done"
          ) : (
            <>
              {hot ? <b>{deal.next.daysFromToday! < 0 ? "Overdue: " : "Due today: "}</b> : "Next: "}
              {deal.next.name}
              {deal.next.dueDate && `, ${formatShort(new Date(deal.next.dueDate))}`}
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
