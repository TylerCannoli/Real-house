import { formatLong, formatMoney, formatShort, formatWeekday, relativeDay } from "@/lib/dates";
import { SIDE_LABEL, STAGES } from "@/lib/domain";
import type { DealPanelData } from "@/lib/queries";
import { fileVisibilityLabel } from "@/lib/visibility";
import { Avatar } from "./Avatar";
import { PanelShell } from "./PanelShell";

const OWNER_LABEL: Record<string, string> = {
  BUYER_SIDE: "Buyer side",
  LISTING_SIDE: "Listing side",
  LENDER: "Lender",
  TITLE: "Title company",
  BOTH: "Both sides",
};

function d(iso: string | null) {
  return iso ? new Date(iso) : null;
}

function Timeline({ deal }: { deal: DealPanelData }) {
  const stage = STAGES[deal.stageStep]!;
  const firstOpen = deal.milestones.find((m) => !m.done);
  const left = deal.milestones.filter((m) => !m.done).length;
  const p = deal.privateInfo;
  const take =
    p && deal.price && p.commissionBps != null
      ? Math.round((deal.price * p.commissionBps) / 10000)
      : null;

  return (
    <>
      <div className="stages" aria-label="Stage">
        {STAGES.map((s, i) => (
          <div key={s.key} className={i < deal.stageStep ? "done" : i === deal.stageStep ? "now" : ""}>
            {s.label}
          </div>
        ))}
      </div>
      <div className="tip">
        <b>Where this deal is: {stage.label}</b>
        {stage.tip}
      </div>

      <div className="facts">
        <div>
          <b>{formatMoney(deal.price)}</b>
          <span>{deal.effectiveDate ? "contract price" : "list price"}</span>
        </div>
        {deal.closingDate && (
          <div>
            <b>{formatShort(new Date(deal.closingDate))}</b>
            <span>closing, {relativeDay(new Date(deal.closingDate)).toLowerCase()}</span>
          </div>
        )}
        <div>
          <b>{left}</b>
          <span>steps left</span>
        </div>
      </div>

      <section>
        <h2>Steps</h2>
        {deal.milestones.map((m) => {
          const due = d(m.dueDate);
          const late = !m.done && m.daysFromToday != null && m.daysFromToday < 0;
          const cls = m.done ? "done" : late ? "late" : m.id === firstOpen?.id ? "next" : "";
          return (
            <div key={m.id} className={`step ${cls}`}>
              <div className="dot">{m.done ? "✓" : ""}</div>
              <div className="d">
                {due ? formatShort(due) : "No date"}
                {due && <small>{late ? relativeDay(due) : formatWeekday(due)}</small>}
              </div>
              <div>
                <div className="n">
                  {m.name}
                  {!m.dateConfirmed && due && <span className="chip prop">Proposed date</span>}
                  {m.dateEdited && <span className="chip">Changed</span>}
                  {deal.otherAgent && <span className="chip">{OWNER_LABEL[m.owner] ?? m.owner}</span>}
                </div>
                {m.tip && !m.done && <div className="t">{m.tip}</div>}
              </div>
            </div>
          );
        })}
        {deal.template && !deal.template.daysConfirmed && (
          <p className="mute" style={{ fontSize: 13, marginTop: 12 }}>
            Dates come from the {deal.template.name} template. Its day counts haven&apos;t been checked against the
            current Arkansas contract yet, so confirm each date against the signed contract.
          </p>
        )}
      </section>

      {p && (
        <section className="private">
          <h2>
            <span aria-hidden="true">🔒</span> Only you see this
          </h2>
          <div className="facts" style={{ marginTop: 0 }}>
            <div>
              <b>{take != null ? formatMoney(take) : "Not set"}</b>
              <span>
                your side&apos;s commission
                {p.commissionBps != null ? ` (${p.commissionBps / 100}%)` : ""}
              </span>
            </div>
            {take != null && p.agentSplitBps != null && (
              <div>
                <b>{formatMoney(Math.round((take * p.agentSplitBps) / 10000))}</b>
                <span>after your {p.agentSplitBps / 100}% split</span>
              </div>
            )}
          </div>
          {p.notes.length === 0 ? (
            <p className="mute">No private notes yet.</p>
          ) : (
            p.notes.map((n) => (
              <div key={n.id} className="note">
                {n.body}
                <div className="mute" style={{ fontSize: 12 }}>
                  {formatShort(new Date(n.createdAt))}
                </div>
              </div>
            ))
          )}
          {deal.otherAgent && (
            <p className="mute" style={{ fontSize: 13, marginBottom: 0 }}>
              {deal.otherAgent.name} can&apos;t see your notes or pay, and you can&apos;t see theirs.
            </p>
          )}
        </section>
      )}
    </>
  );
}

function Documents({ deal }: { deal: DealPanelData }) {
  const withDocs = deal.milestones.filter((m) => m.documents.length > 0);
  const all = withDocs.flatMap((m) => m.documents);
  const inCount = all.filter((x) => x.received).length;
  return (
    <>
      <p className="mute" style={{ marginTop: 0 }}>
        {inCount} of {all.length} documents in. Everyone on the deal sees which documents are in; documents marked
        agents only stay between the agents.
      </p>
      {withDocs.map((m) => (
        <section key={m.id}>
          <h2>{m.name}</h2>
          {m.documents.map((doc) => (
            <div key={doc.id} className="row">
              <div>
                <b>{doc.name}</b>
                <div className="sub">
                  {doc.received ? "In" : "Waiting"}
                  {doc.visibility === "AGENTS" ? (
                    <span className="chip lock">Agents only</span>
                  ) : (
                    <span className="chip">Everyone</span>
                  )}
                </div>
              </div>
              <span className={`chip ${doc.received ? "accent" : ""}`}>{doc.received ? "✓ In" : "Missing"}</span>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

function Files({ deal }: { deal: DealPanelData }) {
  const folders = [...new Set(deal.files.map((f) => f.folder))];
  return (
    <>
      <p className="mute" style={{ marginTop: 0 }}>
        Files a client uploads go to their own agent first. Their agent decides whether to share them with the
        other side.
      </p>
      {deal.files.length === 0 && <p className="mute">No files yet.</p>}
      {folders.map((folder) => (
        <div key={folder}>
          <div className="folder">📁 {folder}</div>
          {deal.files
            .filter((f) => f.folder === folder)
            .map((f) => (
              <div key={f.id} className="row">
                <div>
                  <b>{f.name}</b>
                  <div className="sub">
                    {f.uploader} · {formatShort(new Date(f.createdAt))}
                    <span className={`chip ${f.visibility === "OWN_AGENT" ? "prop" : f.visibility === "EVERYONE" ? "" : "lock"}`}>
                      {fileVisibilityLabel(f.visibility, f.sideLabel ?? undefined)}
                    </span>
                  </div>
                </div>
                {f.canShare && f.visibility !== "EVERYONE" && (
                  <span className="mute" style={{ fontSize: 12 }}>
                    You can share this
                  </span>
                )}
              </div>
            ))}
        </div>
      ))}
    </>
  );
}

function People({ deal }: { deal: DealPanelData }) {
  return (
    <>
      <section>
        <h2>People on this deal</h2>
        {deal.members.map((m) => (
          <div key={m.id} className="row person">
            <Avatar name={m.name} pending={m.status === "INVITED"} />
            <div>
              <b>{m.name}</b>
              {m.isYou && <span className="chip accent">You</span>}
              <div className="sub">
                {m.roleLabel}
                {m.company ? `, ${m.company}` : ""}
                {m.email && (
                  <>
                    {" · "}
                    <a href={`mailto:${m.email}`}>{m.email}</a>
                  </>
                )}
              </div>
            </div>
            <span className={`chip ${m.status === "INVITED" ? "prop" : "accent"}`}>
              {m.status === "INVITED" ? "Invite sent" : "Joined"}
            </span>
          </div>
        ))}
      </section>
      <section>
        <h2>Invite people</h2>
        <p style={{ marginTop: 0 }}>
          Deal code <span className="code">{deal.code}</span>
        </p>
        <p className="mute" style={{ fontSize: 14 }}>
          Buyers, sellers and the other agent join with this code. Clients you invite land on your side, so their
          messages and uploads come to you first.
        </p>
      </section>
    </>
  );
}

function Updates({ deal }: { deal: DealPanelData }) {
  return (
    <>
      <p className="mute" style={{ marginTop: 0 }}>
        Messages here are also sent by email. &quot;Agents only&quot; messages never reach clients.
      </p>
      {deal.messages.length === 0 && <p className="mute">No messages yet.</p>}
      {deal.messages.map((m) => (
        <div key={m.id} className="msg">
          <div className="by">
            <b>{m.isYou ? "You" : m.author}</b> · {relativeDay(new Date(m.createdAt))}
            {m.visibility === "AGENTS" && <span className="chip lock">Agents only</span>}
          </div>
          <p>{m.body}</p>
        </div>
      ))}
    </>
  );
}

function Info({ deal }: { deal: DealPanelData }) {
  return (
    <dl className="info">
      <dt>Property</dt>
      <dd>
        {deal.address}, {deal.city}, {deal.state} {deal.zip}
      </dd>
      <dt>MLS #</dt>
      <dd>{deal.mlsNumber ?? <span className="mute">Not added</span>}</dd>
      <dt>Price</dt>
      <dd>{formatMoney(deal.price)}</dd>
      <dt>Effective date</dt>
      <dd>{deal.effectiveDate ? formatLong(new Date(deal.effectiveDate)) : <span className="mute">No contract yet</span>}</dd>
      <dt>Closing</dt>
      <dd>{deal.closingDate ? formatLong(new Date(deal.closingDate)) : <span className="mute">Not set</span>}</dd>
      <dt>Template</dt>
      <dd>{deal.template?.name ?? "None"}</dd>
      <dt>Other agent</dt>
      <dd>
        {deal.otherAgent ? (
          `${deal.otherAgent.name} (${SIDE_LABEL[deal.otherAgent.side]})`
        ) : (
          <span className="mute">Not on RealHouse yet</span>
        )}
      </dd>
    </dl>
  );
}

export function DealPanel({ deal, closeHref }: { deal: DealPanelData; closeHref: string }) {
  const header = (
    <div>
      <h1 id="deal-title">{deal.address}</h1>
      <p>
        {deal.city}
        {deal.mySide && ` · ${SIDE_LABEL[deal.mySide]}`} · {STAGES[deal.stageStep]!.label}
        {deal.otherAgent && <span className="chip accent">Shared with {deal.otherAgent.name}</span>}
      </p>
    </div>
  );
  return (
    <PanelShell
      closeHref={closeHref}
      header={header}
      tabs={[
        { key: "timeline", label: "Timeline", content: <Timeline deal={deal} /> },
        { key: "documents", label: "Documents", content: <Documents deal={deal} /> },
        { key: "files", label: `Files (${deal.files.length})`, content: <Files deal={deal} /> },
        { key: "people", label: "People", content: <People deal={deal} /> },
        { key: "updates", label: `Updates (${deal.messages.length})`, content: <Updates deal={deal} /> },
        { key: "info", label: "Info", content: <Info deal={deal} /> },
      ]}
    />
  );
}
