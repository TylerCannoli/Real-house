const COLORS = ["#14284b", "#0e7c72", "#7a6a58", "#5b6b7a", "#8a4f6b", "#4f6b5b"];

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .map((w) => w[0]!.toUpperCase())
    .slice(0, 2)
    .join("");
}

function colorFor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length]!;
}

export function Avatar({ name, pending }: { name: string; pending?: boolean }) {
  return (
    <span className={`av${pending ? " pend" : ""}`} style={{ background: colorFor(name) }} title={name}>
      {initials(name)}
    </span>
  );
}
