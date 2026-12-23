/** The MindCreed mark: an open book whose page edges read as an M. */
export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 56) / 64} viewBox="0 0 64 56" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d="M4 6.5C13 8.5 24 12 32 18c8-6 19-9.5 28-11.5V40c-9 2-20 5.5-28 11.5C24 45.5 13 42 4 40Z" />
      <path d="M13.5 15v25M23 18.5v25M41 18.5v25M50.5 15v25" />
    </svg>
  );
}
