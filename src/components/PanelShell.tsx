"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

export type PanelTab = { key: string; label: string; content: ReactNode };

// The floating half-screen panel. Tab content is rendered on the server and
// passed in; this component only handles switching tabs and closing.
export function PanelShell({
  closeHref,
  header,
  tabs,
  initialTab,
}: {
  closeHref: string;
  header: ReactNode;
  tabs: PanelTab[];
  initialTab?: string;
}) {
  const router = useRouter();
  const [active, setActive] = useState(initialTab ?? tabs[0]?.key);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(closeHref, { scroll: false });
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [closeHref, router]);

  const current = tabs.find((t) => t.key === active) ?? tabs[0];

  return (
    <>
      <Link href={closeHref} scroll={false} className="scrim" aria-label="Close deal" />
      <aside className="panel" role="dialog" aria-modal="true" aria-labelledby="deal-title">
        <header>
          <div className="ph">
            {header}
            <Link href={closeHref} scroll={false} className="close" aria-label="Close">
              ×
            </Link>
          </div>
          <div className="tabs" role="tablist">
            {tabs.map((t) => (
              <button key={t.key} role="tab" aria-selected={t.key === current?.key} onClick={() => setActive(t.key)}>
                {t.label}
              </button>
            ))}
          </div>
        </header>
        <div className="body" role="tabpanel">
          {current?.content}
        </div>
      </aside>
    </>
  );
}
