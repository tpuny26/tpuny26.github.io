export function SoccerBallSvg({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#ffffff" stroke="#0f172a" strokeWidth="4" />
      <polygon points="32,16 44,25 39,40 25,40 20,25" fill="#0f172a" />
      <path
        d="M32 3 L32 16 M59 23 L44 25 M49 54 L39 40 M15 54 L25 40 M5 23 L20 25"
        stroke="#0f172a"
        strokeWidth="3.5"
      />
    </svg>
  );
}
