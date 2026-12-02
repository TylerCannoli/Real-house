import Link from "next/link";

export default function NotFound() {
  return (
    <main className="main">
      <h1>We couldn&apos;t find that</h1>
      <p className="mute">The deal may have been removed, or you may not be on it.</p>
      <Link className="btn" href="/">
        Back to home
      </Link>
    </main>
  );
}
