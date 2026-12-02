export function CrewHeightIcon({ size = 22, strokeWidth = 1.9, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Crew sock silhouette */}
      <path d="M5.5 3h6v9.6c0 1 .5 1.9 1.4 2.5l2.7 1.8c1.1.7 1.3 2.2.4 3.1-.7.7-1.8.9-2.8.5l-6.6-2.4A2.6 2.6 0 0 1 5 15.7V3.5a.5.5 0 0 1 .5-.5Z" />
      {/* Ribbed crew cuff bands */}
      <path d="M5 6.2h6.5" />
      <path d="M5 8.8h6.5" />
      {/* Vertical mid-calf height gauge */}
      <path d="M18.5 3.5v11" />
      <path d="m16.5 5.5 2-2 2 2" />
      <path d="m16.5 12.5 2 2 2-2" />
    </svg>
  );
}

export function ArchSupportIcon({ size = 22, strokeWidth = 1.9, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Contoured side-profile foot */}
      <path d="M6.2 4.8C5.4 6.7 4 8.2 3.5 10c-.5 1.8.8 3.5 2.7 3.5 1.8 0 3.1-2.2 5.8-2.2 2.5 0 3.8 2.2 5.8 2.2 1.5 0 2.6-.7 2.8-1.8.2-1-.6-1.9-1.6-2.1l-4.3-.9a4.8 4.8 0 0 1-2.6-1.5L10 4.8" />
      {/* Ergonomic arch support cradle */}
      <path d="M5 17.2c2.8-2 4.8-2.8 7-2.8s4.2.8 7 2.8" />
      {/* Upward compression & support lift */}
      <path d="M12 21v-3.8" />
      <path d="m10 19 2-2 2 2" />
    </svg>
  );
}

export function AnkleHeightIcon({ size = 22, strokeWidth = 1.9, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Low-cut ankle sock silhouette */}
      <path d="M13.1 7.3h4.8v4.6c0 2.1-1.3 3.7-3.4 4l-6.2.8c-1.2.2-2.2-.8-2.2-2 0-.9.6-1.7 1.5-2l3.8-1.2c.9-.3 1.7-1.1 1.7-2.1V7.3Z" />
      {/* Ribbed low-ankle cuff stripe */}
      <path d="M13.1 9.8h4.8" />
      {/* Reinforced toe cap line */}
      <path d="M8.4 12.6c.7.9.9 2.3.4 3.9" />
    </svg>
  );
}
