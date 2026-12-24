import * as React from "react";
import { Plus } from "lucide-react";
import { cn } from "@shared/lib/utils";

/**
 * NotchedProjectCard
 *
 * Cover image with a concentric rounded notch bitten out of its bottom-right
 * corner, nesting an action disc (Add to Cart / Open) inside it.
 *
 * Uses CSS variables (--disc, --block, --fillet) for responsive sizing so the
 * notch looks balanced on both 2-column mobile grids and 3-column desktop grids.
 */
export function NotchedProjectCard({
  title,
  description,
  image,
  imageAlt = "",
  topLeftOverlay,
  topRightOverlay,
  actionIcon,
  actionAriaLabel = "Add item",
  onCardClick,
  onActionClick,
  onMouseEnter,
  onTouchStart,
  surface = "var(--color-background, #FFFBF5)",
  accent = "#dc2626",
  accentForeground = "#ffffff",
  className,
}) {
  return (
    <article
      onClick={onCardClick}
      onMouseEnter={onMouseEnter}
      onTouchStart={onTouchStart}
      className={cn(
        "group flex flex-col h-full cursor-pointer rounded-[18px] sm:rounded-[24px] outline-none",
        "[--disc:36px] [--block:44px] [--fillet:18px] sm:[--disc:48px] sm:[--block:58px] sm:[--fillet:22px]",
        className
      )}
    >
      <div className="relative">
        {/* Top-Right Floating Badge (half above, half on the card) */}
        {topRightOverlay && (
          <div className="pointer-events-none absolute -top-2 right-2.5 sm:-top-2.5 sm:right-3 z-20">
            {topRightOverlay}
          </div>
        )}

        {/* Cover Image (No hover scale/zoom, full color) */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] sm:rounded-[24px] bg-amber-50/50">
          <img
            loading="lazy"
            decoding="async"
            src={image}
            alt={imageAlt}
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Top-Left Compact Overlay (Price Pill) */}
          {topLeftOverlay && (
            <div className="pointer-events-none absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-10">
              {topLeftOverlay}
            </div>
          )}
        </div>

        {/* Concentric Bottom-Right Notch + Fillets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0"
          style={{
            width: "var(--block)",
            height: "var(--block)",
            borderTopLeftRadius: "calc(var(--block) - var(--disc) / 2)",
            background: surface,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            bottom: "var(--block)",
            right: 0,
            width: "var(--fillet)",
            height: "var(--fillet)",
            background: `radial-gradient(circle at top left, transparent calc(var(--fillet) - 0.5px), ${surface} var(--fillet))`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            bottom: 0,
            right: "var(--block)",
            width: "var(--fillet)",
            height: "var(--fillet)",
            background: `radial-gradient(circle at top left, transparent calc(var(--fillet) - 0.5px), ${surface} var(--fillet))`,
          }}
        />

        {/* Nested Add Action Disc */}
        <button
          type="button"
          aria-label={actionAriaLabel}
          onClick={(e) => {
            if (onActionClick) {
              e.stopPropagation();
              onActionClick(e);
            }
          }}
          className="absolute bottom-0 right-0 flex items-center justify-center rounded-full shadow-sm active:scale-[0.94] transition-[background-color,transform] duration-150 cursor-pointer"
          style={{
            width: "var(--disc)",
            height: "var(--disc)",
            backgroundColor: accent,
            color: accentForeground,
          }}
        >
          {actionIcon || <Plus className="size-4 sm:size-5" strokeWidth={2.5} />}
        </button>
      </div>

      {/* Title & Compact Description (1 line mobile, 3 lines desktop) */}
      <div className="pt-2 sm:pt-3.5 px-0.5 flex flex-col flex-grow">
        <h3 className="!text-[13px] sm:!text-base font-bold tracking-tight text-slate-900 leading-snug capitalize line-clamp-2 break-words">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs leading-relaxed text-slate-500 line-clamp-1 sm:line-clamp-3">
            {description}
          </p>
        )}
      </div>
    </article>
  );
}

export default NotchedProjectCard;
