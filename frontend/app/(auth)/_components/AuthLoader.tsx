// Full-screen loader shown while signing in and until the dashboard appears
export function AuthLoader({
  message = "Signing you in...",
}: {
  message?: string;
}) {
  return (
    <div
      role="status"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-background/95 motion-safe:animate-in motion-safe:fade-in fill-mode-both duration-200 ease-out"
    >
      <div className="relative grid size-20 place-items-center">
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden
          className="absolute inset-0 motion-safe:animate-spin"
        >
          <circle
            cx="24"
            cy="24"
            r="21"
            stroke="currentColor"
            strokeWidth="2.5"
            opacity="0.12"
          />
          <circle
            cx="24"
            cy="24"
            r="21"
            stroke="#C8A45C"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="28 100"
          />
        </svg>
        <span aria-hidden className="text-2xl font-bold text-primary">
          ₱
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
