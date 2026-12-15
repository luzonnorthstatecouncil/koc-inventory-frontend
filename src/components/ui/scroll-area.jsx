import * as React from "react"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"

import { cn } from "@/lib/utils"

/**
 * orientation: "vertical" | "horizontal" | "both"
 * viewportRef / viewportClassName reach the element that actually scrolls.
 * A max-h-* on the root is passed down to the viewport, so `max-h-64` alone is enough.
 */
function ScrollArea({
  className,
  children,
  orientation = "vertical",
  viewportRef,
  viewportClassName,
  scrollbarClassName,
  thumbClassName,
  ...props
}) {
  const showVertical = orientation === "vertical" || orientation === "both"
  const showHorizontal = orientation === "horizontal" || orientation === "both"

  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={cn("relative", className)} {...props}>
      <ScrollAreaPrimitive.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        className={cn(
          "focus-visible:ring-ring/50 size-full max-h-[inherit] rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1",
          // Radix wraps content in a display:table div that grows to fit its content; when only
          // scrolling vertically, block keeps children at the viewport's width so truncate works.
          orientation === "vertical" && "[&>div]:!block",
          viewportClassName
        )}>
        {children}
      </ScrollAreaPrimitive.Viewport>
      {showVertical && (
        <ScrollBar orientation="vertical" className={scrollbarClassName} thumbClassName={thumbClassName} />
      )}
      {showHorizontal && (
        <ScrollBar orientation="horizontal" className={scrollbarClassName} thumbClassName={thumbClassName} />
      )}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  className,
  thumbClassName,
  orientation = "vertical",
  ...props
}) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" &&
          "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" &&
          "h-2.5 flex-col border-t border-t-transparent",
        className
      )}
      {...props}>
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className={cn(
          "bg-border relative flex-1 rounded-full",
          // Vertical thumbs sit in the gutter just outside the content
          orientation === "vertical" && "translate-x-2.5",
          thumbClassName
        )} />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  );
}

export { ScrollArea, ScrollBar }
