"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-bg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-neon focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-cyan-neon/15 border border-cyan-neon/40 text-cyan-neon hover:bg-cyan-neon/25 hover:shadow-glow-cyan",
        primary:
          "bg-gradient-to-br from-cyan-neon to-cyan-dim text-bg font-semibold hover:shadow-glow-cyan-lg",
        ghost:
          "text-ink-muted hover:text-cyan-neon hover:bg-white/[0.03]",
        outline:
          "border border-border text-ink hover:border-cyan-neon/50 hover:text-cyan-neon",
        danger:
          "bg-alert/15 border border-alert/40 text-alert hover:bg-alert/25 hover:shadow-glow-red",
        gold:
          "bg-gold/15 border border-gold/40 text-gold hover:bg-gold/25 hover:shadow-glow-gold",
        link: "text-cyan-neon underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
