import { KEYDOWN_METHOD } from "./event-map.js";
import type { KeyForwardConfig } from "./types.js";

/** Send a notification to the host. */
type SendFn = (method: string, params: Record<string, unknown>) => void;

/**
 * Lowercased `KeyboardEvent.key` values that stay native under Ctrl/Cmd in the
 * default matcher: clipboard, undo/redo, word/line delete, and caret movement.
 */
const NATIVE_MODIFIED_KEYS: ReadonlySet<string> = new Set([
  "c",
  "v",
  "x",
  "a",
  "z",
  "y",
  "backspace",
  "delete",
  "arrowleft",
  "arrowright",
  "arrowup",
  "arrowdown",
  "home",
  "end",
]);

const CODE_KEY_LETTER = /^Key[A-Z]$/;
const ASCII_LETTER = /^[a-z]$/;
const APPLE_PLATFORM = /\b(mac|iphone|ipad|ipod)/i;

/**
 * Resolve the lowercased key name used by the default exclusion checks.
 *
 * Keeps `event.key` for ASCII characters (so Latin remaps like AZERTY/Dvorak
 * follow the layout), and falls back to `event.code` (`KeyA`–`KeyZ`) when
 * `event.key` is a single non-ASCII character (so non-Latin layouts like
 * Cyrillic/Greek/Hebrew/Arabic still match native editing keys).
 */
function normalizedKey(event: KeyboardEvent): string {
  const { key, code } = event;
  if (key.length === 1 && key.charCodeAt(0) > 0x7f && CODE_KEY_LETTER.test(code)) {
    return code.slice(3).toLowerCase();
  }
  return key.toLowerCase();
}

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  const uaPlatform = (navigator as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData?.platform;
  const platform = uaPlatform || navigator.platform || navigator.userAgent || "";
  return APPLE_PLATFORM.test(platform);
}

/**
 * Forward keyboard shortcuts from the iframe document to the host.
 *
 * By default, forwards Escape and Ctrl/Cmd shortcuts while leaving Ctrl+Alt /
 * AltGraph combos (without Meta), Ctrl+letter combos (without Cmd) on Apple
 * platforms, and native text-editing keys (clipboard, undo/redo, delete, caret
 * movement, including non-Latin layouts) untouched. Apps can pass a
 * `KeyForwardConfig[]` array via `forwardKeys` to forward specific combos
 * (including excluded ones).
 */
export class KeyboardForwarder {
  private listener: (event: KeyboardEvent) => void;
  private destroyed = false;

  constructor(send: SendFn, customKeys?: KeyForwardConfig[]) {
    const config = customKeys ?? null; // null = default behavior

    this.listener = (event: KeyboardEvent) => {
      if (this.destroyed) return;
      if (this.shouldForward(event, config)) {
        event.preventDefault();
        send(KEYDOWN_METHOD, {
          key: event.key,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
        });
      }
    };

    document.addEventListener("keydown", this.listener);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    document.removeEventListener("keydown", this.listener);
  }

  private shouldForward(event: KeyboardEvent, config: KeyForwardConfig[] | null): boolean {
    // Empty array = forwarding disabled
    if (config && config.length === 0) return false;

    // Custom config: match exactly
    if (config) {
      return config.some(
        (k) =>
          event.key.toLowerCase() === k.key.toLowerCase() &&
          (k.ctrl === undefined || event.ctrlKey === k.ctrl) &&
          (k.meta === undefined || event.metaKey === k.meta) &&
          (k.shift === undefined || event.shiftKey === k.shift) &&
          (k.alt === undefined || event.altKey === k.alt),
      );
    }

    // Default: forward Escape and Ctrl/Cmd shortcuts, leaving Ctrl+Alt /
    // AltGraph combos (without Meta), Ctrl+letter combos (without Cmd) on
    // Apple platforms, and native text-editing keys (clipboard, undo/redo,
    // delete, caret movement) for the browser to handle.
    if (event.key === "Escape") return true;
    if (event.ctrlKey || event.metaKey) {
      // AltGr is reported as Ctrl+Alt on Windows and/or via the AltGraph
      // modifier state; never intercept Ctrl+Alt (without Meta) or AltGraph.
      if (
        !event.metaKey &&
        ((event.ctrlKey && event.altKey) || event.getModifierState?.("AltGraph"))
      ) {
        return false;
      }
      const key = normalizedKey(event);
      if (NATIVE_MODIFIED_KEYS.has(key)) return false;
      // On Apple platforms, host shortcuts use Cmd while Ctrl+letter without
      // Cmd drives native Cocoa text-editing keys (Ctrl+E/K/D/H/F/B/P/N/T/O).
      if (event.ctrlKey && !event.metaKey && ASCII_LETTER.test(key) && isApplePlatform()) {
        return false;
      }
      return true;
    }
    return false;
  }
}
