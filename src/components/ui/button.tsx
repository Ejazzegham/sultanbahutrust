import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-gradient-to-b from-brand-700 to-brand-900 text-white shadow-[0_10px_22px_-12px_rgb(7_91_53/0.8)] hover:brightness-110",
        emerald: "bg-brand-600 text-white hover:bg-brand-700",
        outline: "border border-brand-800/25 bg-white text-brand-800 hover:bg-brand-50",
        ghost: "text-ink hover:bg-brand-50",
        onDark: "bg-white text-brand-800 hover:bg-brand-50",
        gold: "gold-foil text-brand-950 shadow-[0_8px_24px_-8px_rgb(200_166_75/0.7)] hover:brightness-110",
        glass: "border border-white/30 bg-white/5 text-white backdrop-blur hover:bg-white/15",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm",
        lg: "h-12 px-7 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";
