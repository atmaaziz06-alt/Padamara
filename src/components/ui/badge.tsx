import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-olive-600 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-forest-900 text-cream-100",
        secondary: "border-transparent bg-cream-300 text-forest-900",
        accent: "border-transparent bg-olive-600 text-cream-100",
        outline: "border-border bg-white/80 text-forest-900",
        success:
          "border-brand-success/25 bg-brand-success/12 text-brand-success",
        warning:
          "border-brand-warning/30 bg-brand-warning/15 text-[#7A5614]",
        danger:
          "border-brand-danger/25 bg-brand-danger/12 text-brand-danger",
        info: "border-brand-info/25 bg-brand-info/12 text-brand-info",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

