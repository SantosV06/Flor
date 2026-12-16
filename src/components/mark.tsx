export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="8" fill="var(--color-rose)" />
      <g fill="var(--color-paper)">
        <circle cx="16" cy="10.2" r="4.85" />
        <circle cx="21.15" cy="13.85" r="4.85" />
        <circle cx="19.2" cy="19.75" r="4.85" />
        <circle cx="12.8" cy="19.75" r="4.85" />
        <circle cx="10.85" cy="13.85" r="4.85" />
      </g>
      <circle cx="16" cy="15.15" r="2.45" fill="var(--color-blush)" />
    </svg>
  );
}
