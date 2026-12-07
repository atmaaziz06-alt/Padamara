import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-forest-900 text-cream-100 shadow-brand-xs hover:bg-forest-700",
        accent:
          "bg-olive-600 text-cream-100 shadow-brand-xs hover:bg-olive-600/90",
        secondary:
          "bg-cream-300 text-forest-900 hover:bg-cream-200",
        outline:
          "border border-border bg-white text-forest-900 hover:bg-cream-200/70",
        ghost:
          "text-forest-900 hover:bg-cream-200/80",
        destructive:
          "bg-brand-danger text-cream-100 shadow-brand-xs hover:bg-brand-danger/90",
        success:
          "bg-brand-success text-cream-100 shadow-brand-xs hover:bg-brand-success/90",
        link: "text-olive-600 underline-offset-4 hover:underline",
        "driver-primary":
          "bg-cream-100 text-forest-900 shadow-brand-xs hover:bg-cream-300 font-semibold",
        "driver-ghost":
          "text-cream-100 hover:bg-forest-700",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 rounded-lg px-3.5 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-11 w-11",
        "icon-sm": "h-9 w-9 rounded-lg",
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

