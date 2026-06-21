import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 mb-4", className)}>
      <span className="h-px w-8 bg-gold" />
      <span className="font-display uppercase tracking-[0.3em] text-xs text-gold">{children}</span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={cn("max-w-3xl", center && "mx-auto text-center")}>
      {eyebrow && (
        <div className={cn(center && "flex justify-center")}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      )}
      <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-muted-foreground text-base sm:text-lg">{subtitle}</p>}
    </div>
  );
}

export function PriceTag({
  amount,
  unit,
  struck,
}: {
  amount: string;
  unit?: string;
  struck?: string;
}) {
  return (
    <div className="flex items-baseline gap-2">
      {struck && <span className="text-muted-foreground line-through text-lg">{struck}</span>}
      <span className="font-display text-4xl font-bold gold-gradient-text">{amount}</span>
      {unit && <span className="text-muted-foreground text-sm">{unit}</span>}
    </div>
  );
}
