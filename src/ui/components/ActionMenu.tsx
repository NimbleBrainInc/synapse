/**
 * ActionMenu — an accessible overflow (`⋯`) menu behind a `Button` trigger.
 *
 * Implements the WAI-ARIA menu-button pattern:
 * - ArrowDown/ArrowUp on the closed trigger open the menu at the first/last enabled item.
 * - Opening moves focus into the menu; ArrowDown/ArrowUp wrap across enabled items;
 *   Home/End jump to the first/last enabled item.
 * - Escape closes the menu, restores focus to the trigger, and stops propagation so an
 *   enclosing `Drawer` or `ConfirmDialog` does not close on the same keypress.
 * - Tab and outside pointer presses close the menu, as does viewport resize (because
 *   horizontal alignment is measured on open).
 * - Choosing an item closes the menu and focuses the trigger *before* running `onSelect`,
 *   so any `ConfirmDialog` opened by the action records the visible trigger button as its
 *   focus-restore target instead of a hidden menuitem.
 *
 * Items stay mounted with `hidden` while closed; render any dialog opened by an item
 * outside `ActionMenu` so it is not hidden with the menu.
 */

import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ensureStyle } from "../internal/inject-style.js";
import { type StyleWithVars, tokens } from "../tokens.js";
import { Button } from "./Button.js";

const STYLE_ID = "nb-synapse-action-menu";
const RULES = `
.nb-action-menu {
  position: relative;
  display: inline-flex;
}
.nb-action-menu__list {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: absolute;
  top: calc(100% + 0.25rem);
  z-index: 20;
  min-width: min(var(--nb-menu-min-width), calc(100vw - 2rem));
  max-width: calc(100vw - 2rem);
  padding: 0.25rem;
  background: var(--nb-menu-bg);
  border: var(--nb-menu-border-width) solid var(--nb-menu-border);
  border-radius: var(--nb-menu-radius);
  box-shadow: var(--nb-menu-shadow);
  font-family: var(--nb-menu-font);
}
.nb-action-menu__list[hidden] {
  display: none;
}
.nb-action-menu__list--right {
  right: 0;
}
.nb-action-menu__list--left {
  left: 0;
}
.nb-action-menu__heading {
  padding: 0.4rem 0.6rem 0.5rem;
  color: var(--nb-menu-heading-fg);
  font-size: var(--nb-menu-heading-size);
  line-height: var(--nb-menu-heading-line);
  font-weight: var(--nb-menu-heading-weight);
}
.nb-action-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  box-sizing: border-box;
  padding: 0.4rem 0.6rem;
  border: none;
  border-radius: var(--nb-menu-item-radius);
  background: transparent;
  color: var(--nb-menu-fg);
  font-family: var(--nb-menu-font);
  font-size: var(--nb-menu-size);
  line-height: var(--nb-menu-line);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background 130ms ease;
}
.nb-action-menu__item--wrap {
  white-space: normal;
}
.nb-action-menu__item--danger {
  color: var(--nb-menu-danger);
}
.nb-action-menu__item:hover:not(:disabled),
.nb-action-menu__item:focus-visible:not(:disabled) {
  background: var(--nb-menu-item-hover);
  outline: none;
}
.nb-action-menu__item:focus-visible:not(:disabled) {
  box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--nb-menu-accent) 45%, transparent);
}
.nb-action-menu__item:disabled {
  opacity: 0.5;
  cursor: default;
}
`;

const DEFAULT_MIN_WIDTH = "11rem";

export interface ActionMenuItem {
  label: string;
  /** Action invoked when chosen. Items without `onSelect` render disabled. */
  onSelect?: () => void;
  disabled?: boolean;
  /** Renders the item with the danger token for destructive actions. */
  danger?: boolean;
}

export interface ActionMenuProps {
  /** Accessible name for the trigger button and menu (also used as the button tooltip). */
  label: string;
  /** Items rendered inside the menu in order. */
  items: ActionMenuItem[];
  /** Custom trigger content. Defaults to a three-dot (`⋯`) icon. */
  trigger?: ReactNode;
  /** Trigger `Button` variant. Defaults to `"secondary"`. */
  variant?: "primary" | "secondary" | "ghost";
  /** Trigger `Button` size. Defaults to `"sm"`. */
  size?: "sm" | "md";
  /** Optional heading rendered above the items. */
  heading?: string;
  /** Minimum menu width (`number` in px, or any CSS length). Defaults to `"11rem"`. */
  minWidth?: number | string;
  /** Optional class name for the root wrapper. */
  className?: string;
  /** Optional inline style for the root wrapper. */
  style?: CSSProperties;
}

function MoreDotsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="3.5" cy="8" r="1.25" fill="currentColor" />
      <circle cx="8" cy="8" r="1.25" fill="currentColor" />
      <circle cx="12.5" cy="8" r="1.25" fill="currentColor" />
    </svg>
  );
}

function getEnabledItems(menu: HTMLElement | null): HTMLElement[] {
  return Array.from(menu?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? []);
}

function parseWidthPx(value: number | string, rootFontSize: number): number {
  if (typeof value === "number") return value;
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return 11 * rootFontSize;
  if (value.trim().endsWith("rem")) return parsed * rootFontSize;
  return parsed;
}

export function ActionMenu({
  label,
  items,
  trigger,
  variant = "secondary",
  size = "sm",
  heading,
  minWidth = DEFAULT_MIN_WIDTH,
  className,
  style,
}: ActionMenuProps) {
  ensureStyle(STYLE_ID, RULES);
  const [open, setOpen] = useState(false);
  const [alignLeft, setAlignLeft] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const pendingFocusRef = useRef<"first" | "last">("first");
  const menuId = useId();
  const headingId = useId();

  const getTrigger = () => {
    if (!triggerRef.current || !rootRef.current?.contains(triggerRef.current)) {
      triggerRef.current =
        rootRef.current?.querySelector<HTMLElement>('[aria-haspopup="menu"]') ?? null;
    }
    return triggerRef.current;
  };

  useLayoutEffect(() => {
    const rootEl = rootRef.current;
    const menuEl = menuRef.current;
    if (!open || !rootEl || !menuEl) return;

    const rootRect = rootEl.getBoundingClientRect();
    const rootFontSize = Number.parseFloat(getComputedStyle(rootEl).fontSize) || 16;
    const fallbackWidth = parseWidthPx(minWidth, rootFontSize);
    const measuredWidth = menuEl.getBoundingClientRect().width || fallbackWidth;
    const doc = rootEl.ownerDocument;
    const viewportWidth = doc.defaultView?.innerWidth || doc.documentElement.clientWidth || 0;

    // Default to right-aligned (expanding left). Flip to left-aligned (expanding
    // right) when right-alignment would clip the left edge and the right side fits
    // or offers more space.
    const clipsLeft = rootRect.right < measuredWidth;
    const fitsRight = viewportWidth === 0 || rootRect.left + measuredWidth <= viewportWidth;
    const moreRoomRight = viewportWidth === 0 || viewportWidth - rootRect.left > rootRect.right;
    setAlignLeft(clipsLeft && (fitsRight || moreRoomRight));
  }, [open, minWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    const enabled = getEnabledItems(menuRef.current);
    const target = pendingFocusRef.current === "last" ? enabled.at(-1) : enabled[0];
    pendingFocusRef.current = "first";
    target?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const doc = rootRef.current?.ownerDocument;
    const win = doc?.defaultView;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onResize = () => setOpen(false);
    doc?.addEventListener("pointerdown", onPointerDown);
    win?.addEventListener("resize", onResize);
    return () => {
      doc?.removeEventListener("pointerdown", onPointerDown);
      win?.removeEventListener("resize", onResize);
    };
  }, [open]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    // Holding Enter after a destructive action must not open the next menu and fire it too.
    if (e.key === "Enter" && e.repeat) {
      e.preventDefault();
      return;
    }

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        pendingFocusRef.current = e.key === "ArrowUp" ? "last" : "first";
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      // Stop propagation so an enclosing Drawer/ConfirmDialog (which listens on
      // window) does not also close on the same keypress.
      e.stopPropagation();
      setOpen(false);
      getTrigger()?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const enabled = getEnabledItems(menuRef.current);
      if (enabled.length === 0) return;
      const active = rootRef.current?.ownerDocument.activeElement as HTMLElement | null;
      const at = enabled.indexOf(active as HTMLElement);
      const next =
        at === -1
          ? e.key === "ArrowDown"
            ? 0
            : enabled.length - 1
          : (at + (e.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length;
      enabled[next]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const enabled = getEnabledItems(menuRef.current);
      if (enabled.length === 0) return;
      (e.key === "Home" ? enabled[0] : enabled.at(-1))?.focus();
    }
  };

  const menuStyle: StyleWithVars = {
    "--nb-menu-min-width": typeof minWidth === "number" ? `${minWidth}px` : minWidth,
    "--nb-menu-bg": tokens.bg,
    "--nb-menu-border": tokens.border,
    "--nb-menu-border-width": tokens.borderWidth,
    "--nb-menu-radius": tokens.radiusSm,
    "--nb-menu-shadow": tokens.shadowLg,
    "--nb-menu-font": tokens.fontSans,
    "--nb-menu-fg": tokens.fg,
    "--nb-menu-danger": tokens.danger,
    "--nb-menu-accent": tokens.accent,
    "--nb-menu-item-hover": tokens.bgSubtle,
    "--nb-menu-item-radius": tokens.radiusXs,
    "--nb-menu-size": tokens.textSmSize,
    "--nb-menu-line": tokens.textSmLine,
    "--nb-menu-heading-fg": tokens.fgMuted,
    "--nb-menu-heading-size": tokens.textXsSize,
    "--nb-menu-heading-line": tokens.textXsLine,
    "--nb-menu-heading-weight": tokens.weightSemibold,
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: delegates keyboard navigation for the ARIA menu button and popup contained inside.
    <div
      ref={rootRef}
      className={`nb-action-menu ${className ?? ""}`.trim()}
      style={style}
      onKeyDown={onKeyDown}
    >
      <Button
        variant={variant}
        size={size}
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          pendingFocusRef.current = "first";
          setOpen((was) => !was);
        }}
      >
        {trigger ?? <MoreDotsIcon />}
      </Button>
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-label={label}
        aria-describedby={heading ? headingId : undefined}
        hidden={!open}
        className={`nb-action-menu__list nb-action-menu__list--${alignLeft ? "left" : "right"}`}
        style={menuStyle}
      >
        {heading ? (
          <div id={headingId} role="presentation" className="nb-action-menu__heading">
            {heading}
          </div>
        ) : null}
        {items.map((item) => {
          const disabled = Boolean(item.disabled || !item.onSelect);
          const itemClass = [
            "nb-action-menu__item",
            heading ? "nb-action-menu__item--wrap" : "",
            item.danger ? "nb-action-menu__item--danger" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={disabled}
              className={itemClass}
              onClick={() => {
                if (disabled) return;
                setOpen(false);
                // Return focus before running onSelect so a dialog opened by it
                // captures the visible trigger button instead of this hidden item.
                getTrigger()?.focus({ preventScroll: true });
                item.onSelect?.();
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
