// Placeholder wordmark: "RealHous" with a house shape for the final "e".
// Swap for the real logo files once the brand colours are final.

export function HouseMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M50 8 94 44v48H6V44z" fill="currentColor" />
      <rect x="40" y="62" width="20" height="30" rx="2" fill="var(--bg)" opacity="0.9" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark" aria-label="RealHouse">
      RealHous
      <HouseMark />
    </span>
  );
}
