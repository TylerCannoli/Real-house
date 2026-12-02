import Link from "next/link";
import { formatShort, formatWeekday } from "@/lib/dates";
import type { AgendaItem } from "@/lib/queries";

function whenLabel(item: AgendaItem): string {
  const n = item.daysFromToday;
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n < 0) return n === -1 ? "1 day late" : `${-n} days late`;
  return formatWeekday(new Date(item.dueDate));
}

export function AgendaBucket({
  title,
  items,
  tone,
  empty,
}: {
  title: string;
  items: AgendaItem[];
  tone?: "overdue";
  empty: string;
}) {
  return (
    <section className={`bucket ${tone ?? ""}`} aria-label={title}>
      <h2>
        <span>{title}</span>
        <span>{items.length}</span>
      </h2>
      {items.length === 0 ? (
        <p className="empty">{empty}</p>
      ) : (
        items.map((i) => (
          <Link key={i.milestoneId} className="item" href={`/?deal=${i.dealId}`} scroll={false}>
            <div className="when">
              {formatShort(new Date(i.dueDate))}
              <small>{whenLabel(i)}</small>
            </div>
            <div>
              <div className="what">
                {i.name}
                {!i.dateConfirmed && <span className="chip prop">Proposed date</span>}
              </div>
              <div className="where">
                {i.dealAddress} · {i.dealClients}
                {i.shared && <span className="chip accent">Shared</span>}
              </div>
            </div>
          </Link>
        ))
      )}
    </section>
  );
}
