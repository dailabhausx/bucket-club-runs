import { cn } from "@/lib/utils";

/**
 * "BUCKET CLUB. / RUNS" wordmark rendered as crisp CSS typography.
 * RUNS is tucked under CLUB, right-aligned, with a blue->orange treatment.
 */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const scale = {
    sm: { club: "text-lg", runs: "text-[0.7rem]" },
    md: { club: "text-2xl", runs: "text-[0.85rem]" },
    lg: { club: "text-5xl sm:text-6xl", runs: "text-lg sm:text-xl" },
  }[size];

  return (
    <div className={cn("wordmark inline-flex flex-col items-end leading-none select-none", className)}>
      <span className={cn("gold-gradient-text font-bold tracking-tight", scale.club)}>
        BUCKET&nbsp;CLUB<span className="text-bcorange">.</span>
      </span>
      <span
        className={cn("font-bold tracking-[0.18em] italic -mt-0.5", scale.runs)}
        style={{
          background: "linear-gradient(90deg, var(--bcr-blue), var(--bcr-orange))",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        RUNS
      </span>
    </div>
  );
}
