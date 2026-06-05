import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-cyan-neon/30 bg-cyan-neon/10 text-cyan-neon",
        gold: "border-gold/40 bg-gold/12 text-gold",
        alert: "border-alert/50 bg-alert/15 text-alert",
        ok: "border-ok/40 bg-ok/10 text-ok",
        muted: "border-white/10 bg-white/[0.03] text-ink-muted",
        outline: "border-border text-ink-muted",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
