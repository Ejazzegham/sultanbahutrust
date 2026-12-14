"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetTitle = DialogPrimitive.Title;
export const SheetDescription = DialogPrimitive.Description;

export function SheetContent({
  className,
  children,
  side = "right",
  closeClassName,
  overlayClassName,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { side?: "right" | "top"; closeClassName?: string; overlayClassName?: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={cn("fixed inset-0 z-50 bg-ink/50 backdrop-blur-[2px] data-[state=closed]:opacity-0 transition-opacity", overlayClassName)} />
      <DialogPrimitive.Content
        className={cn(
          "fixed z-50 bg-white shadow-lift transition-transform duration-300 focus:outline-none",
          side === "right" &&
            "inset-y-0 right-0 flex w-[min(22rem,92vw)] flex-col data-[state=closed]:translate-x-full",
          side === "top" && "inset-x-0 top-0 data-[state=closed]:-translate-y-full",
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          aria-label="Close"
          className={cn("absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-brand-50", closeClassName)}
        >
          <X className="size-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
