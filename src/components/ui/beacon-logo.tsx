import { cn } from "@/lib/utils/cn";

export function BeaconLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-6 w-6", className)}
    >
      <path
        d="M8.5 6.5C10.5 4.5 13.5 4.5 15.5 6.5"
        stroke="var(--accent-primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M6.5 13.5L3.5 10.5L6.5 7.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 13.5L20.5 10.5L17.5 7.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 18.5H17"
        stroke="var(--accent-primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
