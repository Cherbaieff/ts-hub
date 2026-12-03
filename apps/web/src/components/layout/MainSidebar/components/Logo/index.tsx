export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9A8CFF" />
          <stop offset="1" stopColor="#5A49D8" />
        </linearGradient>
      </defs>
      <path
        d="M28 0h144a28 28 0 0 1 28 28v116a28 28 0 0 1-28 28h-52l-26 28-26-28H28a28 28 0 0 1-28-28V28A28 28 0 0 1 28 0z"
        fill="url(#logo-gradient)"
      />
      <g
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
        opacity=".95"
      >
        <path d="M42 54H158" />
        <path d="M100 54V110" />
      </g>
      <circle cx="42" cy="54" r="15" fill="#fff" />
      <circle cx="158" cy="54" r="15" fill="#fff" />
      <circle cx="100" cy="54" r="11" fill="#fff" opacity=".7" />
      <circle cx="100" cy="112" r="24" fill="#fff" />
      <circle cx="100" cy="112" r="10" fill="#6E5CF0" />
    </svg>
  );
}
