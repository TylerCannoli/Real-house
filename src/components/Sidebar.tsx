import Link from "next/link";
import { HouseMark } from "./Logo";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// Slim sidebar. Pages that aren't built yet are shown but not clickable.
export function Sidebar() {
  return (
    <nav className="side" aria-label="Main">
      <HouseMark className="mark" />
      <Link href="/" aria-current="page">
        {icon("M3 11 12 3l9 8v10h-6v-6H9v6H3z")}
        Home
      </Link>
      <Link href="/#deals">
        {icon("M4 5h16v14H4zM4 10h16")}
        Deals
      </Link>
      <span className="soon" title="Coming soon">
        {icon("M4 6h16v14H4zM4 10h16M9 3v5M15 3v5")}
        Calendar
      </span>
      <span className="soon" title="Coming soon">
        {icon("M16 19v-1a4 4 0 0 0-8 0v1M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z")}
        Clients
      </span>
      <span className="soon" title="Coming soon">
        {icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2")}
        Settings
      </span>
    </nav>
  );
}
