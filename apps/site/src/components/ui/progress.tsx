"use client";

import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Progress({
  className,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn("bg-primary/20 relative h-2 w-full overflow-hidden rounded-full", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="bg-primary h-full w-full flex-1 transition-all"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

interface IndeterminateProgressProps {
  className?: string;
}

function IndeterminateProgress({ className }: IndeterminateProgressProps) {
  return (
    <div
      data-slot="indeterminate-progress"
      className={cn("fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-primary/20", className)}>
      <div className="h-full w-1/3 animate-indeterminate rounded-full bg-primary" />
    </div>
  );
}

export { Progress, IndeterminateProgress };
