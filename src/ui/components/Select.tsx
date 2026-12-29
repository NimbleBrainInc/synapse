/**
 * Select — a thin, token-styled wrapper around native `<select>`.
 *
 * Keeps native keyboard navigation, screen-reader semantics, form participation,
 * and mobile pickers while replacing cramped OS chrome with a balanced control
 * matching `Button` and `SearchField`. The chevron is an inline SVG driven by
 * `currentColor` (`tokens.fgMuted`), so light and dark themes switch via CSS
 * with no hard-coded data-URI color and no React re-render.
 */

import { forwardRef, type SelectHTMLAttributes } from "react";
import { ensureStyle } from "../internal/inject-style.js";
import { type StyleWithVars, tokens } from "../tokens.js";

const STYLE_ID = "nb-synapse-select";
const RULES = `
.nb-select-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  max-width: 100%;
  vertical-align: middle;
}
.nb-select-wrap--full {
  display: flex;
  width: 100%;
}
.nb-select-wrap[hidden] {
  display: none;
}
.nb-select {
  appearance: none;
  -webkit-appearance: none;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: var(--nb-select-pad-y) var(--nb-select-pad-right) var(--nb-select-pad-y) var(--nb-select-pad-left);
  border: var(--nb-select-border-width) solid var(--nb-select-border);
  border-radius: var(--nb-select-radius);
  background: var(--nb-select-bg);
  color: inherit;
  font: inherit;
  cursor: pointer;
  transition: border-color 160ms ease, box-shadow 160ms ease, opacity 130ms ease;
}
.nb-select:hover:not(:disabled):not(:focus-visible) {
  border-color: var(--nb-select-border-strong);
}
.nb-select:focus-visible {
  outline: 2px solid transparent;
  border-color: var(--nb-select-accent);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--nb-select-accent) 18%, transparent);
}
.nb-select[aria-invalid="true"] {
  border-color: var(--nb-select-danger);
}
.nb-select[aria-invalid="true"]:focus-visible {
  border-color: var(--nb-select-danger);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--nb-select-danger) 18%, transparent);
}
.nb-select:disabled {
  opacity: 0.5;
  cursor: default;
}
.nb-select__chevron {
  position: absolute;
  right: var(--nb-select-chevron-right);
  top: 50%;
  transform: translateY(-50%);
  width: 0.9rem;
  height: 0.9rem;
  color: var(--nb-select-chevron);
  pointer-events: none;
  flex-shrink: 0;
}
.nb-select:disabled + .nb-select__chevron {
  opacity: 0.5;
}
`;

export type SelectSize = "sm" | "md";
export type SelectVariant = "field" | "toolbar";

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "multiple"> {
  /** Control sizing aligned with `Button`. Defaults to `"md"`. */
  size?: SelectSize;
  /**
   * Visual surface posture:
   * - `"field"` uses `tokens.bg` for forms and dialogs.
   * - `"toolbar"` uses `tokens.bgSubtle` for inline filter bars.
   * Defaults to `"field"`.
   */
  variant?: SelectVariant;
  /** Stretch to fill the container width. Defaults to `false`. */
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    size = "md",
    variant = "field",
    fullWidth = false,
    hidden,
    style,
    className,
    children,
    ...rest
  },
  ref,
) {
  ensureStyle(STYLE_ID, RULES);

  const wrapStyle: StyleWithVars = {
    "--nb-select-bg": variant === "toolbar" ? tokens.bgSubtle : tokens.bg,
    "--nb-select-chevron": tokens.fgMuted,
    "--nb-select-border": tokens.border,
    "--nb-select-border-strong": tokens.borderStrong,
    "--nb-select-border-width": tokens.borderWidth,
    "--nb-select-accent": tokens.accent,
    "--nb-select-danger": tokens.danger,
    "--nb-select-radius": tokens.radiusSm,
    "--nb-select-pad-y": size === "sm" ? "0.3rem" : "0.45rem",
    "--nb-select-pad-left": size === "sm" ? "0.6rem" : "0.85rem",
    "--nb-select-pad-right": size === "sm" ? "1.85rem" : "2.1rem",
    "--nb-select-chevron-right": size === "sm" ? "0.5rem" : "0.65rem",
    fontFamily: tokens.fontSans,
    fontSize: size === "sm" ? tokens.textSmSize : tokens.textBaseSize,
    lineHeight: size === "sm" ? tokens.textSmLine : tokens.textBaseLine,
    color: tokens.fg,
    ...style,
  };

  return (
    <span
      className={`nb-select-wrap${fullWidth ? " nb-select-wrap--full" : ""}${className ? ` ${className}` : ""}`}
      style={wrapStyle}
      hidden={hidden}
    >
      <select
        ref={ref}
        className={`nb-select nb-select--${variant} nb-select--${size}`}
        hidden={hidden}
        {...rest}
      >
        {children}
      </select>
      <svg
        className="nb-select__chevron"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
      >
        <path
          d="M4 6l4 4 4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
});
