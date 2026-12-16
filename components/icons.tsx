export function Whats({ size = 21 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4.1 17.43A9.7 9.7 0 1 1 7 20.1L2.4 21.5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        fill="currentColor"
        d="M8.5 6.8c.35 0 .56.07.7.42l.93 2.17c.12.27.05.5-.13.75l-.68.86c-.12.16-.12.29 0 .5a8.1 8.1 0 0 0 3.63 3.12c.21.08.38.06.51-.11l1.05-1.3c.19-.24.4-.26.68-.16l2.21 1.05c.34.17.42.25.4.57-.1 1.68-1.4 2.5-2.93 2.47-1.91-.05-4.56-1.45-6.45-3.65-1.48-1.7-2.36-3.52-1.86-5.08.22-.71.96-1.61 1.49-1.61z"
      />
    </svg>
  );
}
export function Instagram({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      fill="none"
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.7" r=".5" fill="currentColor" />
    </svg>
  );
}
