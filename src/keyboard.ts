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

/**
 * Forward keyboard shortcuts from the iframe document to the host.
 *
 * By default, forwards Escape and Ctrl/Cmd shortcuts except AltGr input and
 * native text-editing keys (clipboard, undo/redo, delete, caret movement).
 * Apps can customize via `forwardKeys` config.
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

    // Default: forward Escape and Ctrl/Cmd shortcuts, leaving AltGr character
    // input and native text-editing keys (clipboard, undo/redo, delete, caret
    // movement) for the browser to handle.
    if (event.key === "Escape") return true;
    if (event.ctrlKey || event.metaKey) {
      // AltGr is reported as Ctrl+Alt on Windows and/or via the AltGraph
      // modifier state; never intercept it as a host shortcut.
      if (
        !event.metaKey &&
        ((event.ctrlKey && event.altKey) || event.getModifierState?.("AltGraph"))
      ) {
        return false;
      }
      if (NATIVE_MODIFIED_KEYS.has(event.key.toLowerCase())) return false;
      return true;
    }
    return false;
  }
}
