import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionMenu } from "../../ui/components/ActionMenu.js";
import { ConfirmDialog } from "../../ui/components/ConfirmDialog.js";
import { Drawer } from "../../ui/components/Drawer.js";
import { tokens } from "../../ui/tokens.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function getTrigger() {
  return document.querySelector('[aria-haspopup="menu"]') as HTMLButtonElement;
}

function getMenu() {
  return document.querySelector('[role="menu"]') as HTMLElement;
}

function getItem(label: string) {
  return screen.getByRole("menuitem", { name: label, hidden: true }) as HTMLButtonElement;
}

function mockRect(el: Element, rect: Partial<DOMRect>) {
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    width: 0,
    height: 0,
    toJSON: () => ({}),
    ...rect,
  });
}

describe("ActionMenu", () => {
  it("injects the stylesheet once with token-driven surface, danger, hover, focus, and hidden rules", () => {
    render(
      <>
        <ActionMenu label="First" items={[{ label: "Edit", onSelect: vi.fn() }]} />
        <ActionMenu label="Second" items={[{ label: "Delete", danger: true, onSelect: vi.fn() }]} />
      </>,
    );

    const styles = document.querySelectorAll("#nb-synapse-action-menu");
    expect(styles).toHaveLength(1);
    const css = styles[0]?.textContent ?? "";
    expect(css).toContain(".nb-action-menu__list[hidden]");
    expect(css).toContain("display: none;");
    expect(css).toContain("var(--nb-menu-bg)");
    expect(css).toContain("var(--nb-menu-border)");
    expect(css).toContain("var(--nb-menu-shadow)");
    expect(css).toContain("var(--nb-menu-fg)");
    expect(css).toContain("var(--nb-menu-danger)");
    expect(css).toContain("var(--nb-menu-item-hover)");
    expect(css).toContain("var(--nb-menu-accent)");

    const menu = getMenu();
    expect(menu.style.getPropertyValue("--nb-menu-bg")).toBe(tokens.bg);
    expect(menu.style.getPropertyValue("--nb-menu-border")).toBe(tokens.border);
    expect(menu.style.getPropertyValue("--nb-menu-shadow")).toBe(tokens.shadowLg);
    expect(menu.style.getPropertyValue("--nb-menu-fg")).toBe(tokens.fg);
    expect(menu.style.getPropertyValue("--nb-menu-danger")).toBe(tokens.danger);
    expect(menu.style.getPropertyValue("--nb-menu-item-hover")).toBe(tokens.bgSubtle);
    expect(menu.style.getPropertyValue("--nb-menu-accent")).toBe(tokens.accent);
    expect(menu.style.getPropertyValue("--nb-menu-heading-fg")).toBe(tokens.fgMuted);
  });

  it("wires ARIA attributes, keeps items mounted hidden when closed, and opens to the first enabled item", () => {
    render(
      <ActionMenu
        label="Campaign actions"
        items={[
          { label: "Info only" },
          { label: "Disabled", disabled: true, onSelect: vi.fn() },
          { label: "Pause", onSelect: vi.fn() },
          { label: "Archive", danger: true, onSelect: vi.fn() },
        ]}
      />,
    );

    const trigger = getTrigger();
    const menu = getMenu();
    expect(trigger.getAttribute("aria-label")).toBe("Campaign actions");
    expect(trigger.getAttribute("title")).toBe("Campaign actions");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-controls")).toBe(menu.id);
    expect(menu.getAttribute("aria-label")).toBe("Campaign actions");
    expect(menu.hidden).toBe(true);
    expect(menu.querySelectorAll('[role="menuitem"]')).toHaveLength(4);
    expect(getItem("Info only").disabled).toBe(true);
    expect(getItem("Disabled").disabled).toBe(true);
    expect(getItem("Archive").className).toContain("nb-action-menu__item--danger");
    expect(trigger.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(menu.hidden).toBe(false);
    expect(document.activeElement).toBe(getItem("Pause"));
  });

  it("navigates enabled items with ArrowDown, ArrowUp, Home, and End (wrapping and skipping disabled)", () => {
    render(
      <ActionMenu
        label="Row actions"
        items={[
          { label: "First", onSelect: vi.fn() },
          { label: "Disabled", disabled: true, onSelect: vi.fn() },
          { label: "Second", onSelect: vi.fn() },
          { label: "Third", onSelect: vi.fn() },
        ]}
      />,
    );

    const trigger = getTrigger();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(getMenu().hidden).toBe(false);
    expect(document.activeElement).toBe(getItem("First"));

    fireEvent.keyDown(getItem("First"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(getItem("Second"));

    fireEvent.keyDown(getItem("Second"), { key: "End" });
    expect(document.activeElement).toBe(getItem("Third"));

    fireEvent.keyDown(getItem("Third"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(getItem("First"));

    fireEvent.keyDown(getItem("First"), { key: "ArrowUp" });
    expect(document.activeElement).toBe(getItem("Third"));

    fireEvent.keyDown(getItem("Third"), { key: "Home" });
    expect(document.activeElement).toBe(getItem("First"));

    fireEvent.keyDown(getItem("First"), { key: "Escape" });
    expect(getMenu().hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);

    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(getMenu().hidden).toBe(false);
    expect(document.activeElement).toBe(getItem("Third"));
  });

  it("ignores repeated Enter presses so holding Enter cannot re-open or double-fire", () => {
    render(
      <ActionMenu label="More" items={[{ label: "Remove", danger: true, onSelect: vi.fn() }]} />,
    );
    const trigger = getTrigger();
    const ev = new KeyboardEvent("keydown", {
      key: "Enter",
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    fireEvent(trigger, ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(getMenu().hidden).toBe(true);
  });

  it("closes on Tab, outside pointerdown, and window resize (but not inside pointerdown)", () => {
    render(
      <div>
        <button type="button">Outside</button>
        <ActionMenu label="More" items={[{ label: "Edit", onSelect: vi.fn() }]} />
      </div>,
    );

    const trigger = getTrigger();
    fireEvent.click(trigger);
    expect(getMenu().hidden).toBe(false);

    // Inside pointerdown keeps menu open.
    fireEvent.pointerDown(getMenu());
    expect(getMenu().hidden).toBe(false);

    // Outside pointerdown closes menu.
    fireEvent.pointerDown(screen.getByText("Outside"));
    expect(getMenu().hidden).toBe(true);

    // Tab closes menu without cancelling default traversal.
    fireEvent.click(trigger);
    expect(getMenu().hidden).toBe(false);
    const tabEvent = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
    fireEvent(getItem("Edit"), tabEvent);
    expect(tabEvent.defaultPrevented).toBe(false);
    expect(getMenu().hidden).toBe(true);

    // Window resize closes menu.
    fireEvent.click(trigger);
    expect(getMenu().hidden).toBe(false);
    fireEvent.resize(window);
    expect(getMenu().hidden).toBe(true);
  });

  it("focuses the trigger before running onSelect so a ConfirmDialog restores focus to the trigger", () => {
    let focusedDuringOnSelect: Element | null = null;
    const onSelect = vi.fn(() => {
      focusedDuringOnSelect = document.activeElement;
    });
    render(
      <ActionMenu
        label="Record actions"
        items={[{ label: "Delete", danger: true, onSelect }, { label: "No-op" }]}
      />,
    );

    const trigger = getTrigger();
    fireEvent.click(trigger);
    fireEvent.click(getItem("Delete"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(focusedDuringOnSelect).toBe(trigger);
    expect(getMenu().hidden).toBe(true);

    // Disabled item does not close or run anything.
    fireEvent.click(trigger);
    fireEvent.click(getItem("No-op"));
    expect(getMenu().hidden).toBe(false);
  });

  it("stops Escape propagation inside a Drawer so only the menu closes", () => {
    const onClose = vi.fn();
    render(
      <Drawer open onClose={onClose}>
        <Drawer.Header title="Details" onClose={onClose} />
        <Drawer.Body>
          <ActionMenu label="Item actions" items={[{ label: "Edit", onSelect: vi.fn() }]} />
        </Drawer.Body>
      </Drawer>,
    );

    const trigger = getTrigger();
    fireEvent.click(trigger);
    expect(getMenu().hidden).toBe(false);

    fireEvent.keyDown(getItem("Edit"), { key: "Escape" });
    expect(getMenu().hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(onClose).not.toHaveBeenCalled();

    // Pressing Escape again (now with menu closed) closes the Drawer.
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("works with ConfirmDialog focus restoration when opened from a menu item", () => {
    const onConfirm = vi.fn();
    function Harness() {
      const [confirmOpen, setConfirmOpen] = useState(false);
      return (
        <>
          <ActionMenu
            label="Item actions"
            items={[{ label: "Archive", onSelect: () => setConfirmOpen(true) }]}
          />
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Archive?"
            onConfirm={onConfirm}
          />
        </>
      );
    }

    render(<Harness />);
    const trigger = getTrigger();
    fireEvent.click(trigger);
    fireEvent.click(getItem("Archive"));
    expect(screen.getByRole("alertdialog")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(document.activeElement).toBe(trigger);
  });

  it("renders heading, custom trigger, variant, size, and minWidth", () => {
    render(
      <ActionMenu
        label="Checklist actions"
        trigger={<span>2 to do</span>}
        variant="primary"
        size="md"
        heading="Before going live"
        minWidth="21rem"
        items={[{ label: "Verify domain", onSelect: vi.fn() }]}
      />,
    );

    const trigger = getTrigger();
    const menu = getMenu();
    expect(trigger.textContent).toBe("2 to do");
    expect(menu.style.getPropertyValue("--nb-menu-min-width")).toBe("21rem");
    const headingId = menu.getAttribute("aria-describedby");
    expect(headingId).toBeTruthy();
    const heading = document.getElementById(headingId as string);
    expect(heading?.getAttribute("role")).toBe("presentation");
    expect(heading?.textContent).toBe("Before going live");
    expect(getItem("Verify domain").className).toContain("nb-action-menu__item--wrap");
  });

  it("aligns right when space exists on the left, flips left near the left edge, and picks the roomier side in narrow viewports", () => {
    const innerWidth = window.innerWidth;
    try {
      Object.defineProperty(window, "innerWidth", { value: 600, configurable: true });
      const { container } = render(
        <ActionMenu label="Actions" items={[{ label: "Edit", onSelect: vi.fn() }]} />,
      );
      const root = container.firstElementChild as HTMLElement;
      const menu = getMenu();
      const trigger = getTrigger();

      // Plenty of room on the left -> right-aligned.
      mockRect(root, { left: 540, right: 580 });
      mockRect(menu, { width: 176 });
      fireEvent.click(trigger);
      expect(menu.className).toContain("nb-action-menu__list--right");

      // Near left edge -> flips to left-aligned.
      fireEvent.click(trigger);
      mockRect(root, { left: 16, right: 48 });
      mockRect(menu, { width: 176 });
      fireEvent.click(trigger);
      expect(menu.className).toContain("nb-action-menu__list--left");

      // Very narrow viewport where neither side fits: more room right -> left-aligned.
      fireEvent.click(trigger);
      Object.defineProperty(window, "innerWidth", { value: 200, configurable: true });
      mockRect(root, { left: 60, right: 92 });
      mockRect(menu, { width: 176 });
      fireEvent.click(trigger);
      expect(menu.className).toContain("nb-action-menu__list--left");

      // Very narrow viewport where left side is roomier -> right-aligned.
      fireEvent.click(trigger);
      mockRect(root, { left: 120, right: 152 });
      mockRect(menu, { width: 176 });
      fireEvent.click(trigger);
      expect(menu.className).toContain("nb-action-menu__list--right");
    } finally {
      Object.defineProperty(window, "innerWidth", { value: innerWidth, configurable: true });
    }
  });

  it("handles empty or all-disabled menus safely on open and arrow keys", () => {
    render(<ActionMenu label="Empty" items={[]} />);
    const trigger = getTrigger();
    trigger.focus();
    fireEvent.click(trigger);
    expect(getMenu().hidden).toBe(false);
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    fireEvent.keyDown(trigger, { key: "Home" });
    fireEvent.keyDown(trigger, { key: "End" });
    expect(document.activeElement).toBe(trigger);
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(getMenu().hidden).toBe(true);
  });
});
