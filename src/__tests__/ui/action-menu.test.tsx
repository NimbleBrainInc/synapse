import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionMenu } from "../../ui/components/ActionMenu.js";
import { ConfirmDialog } from "../../ui/components/ConfirmDialog.js";
import { Drawer } from "../../ui/components/Drawer.js";
import { ListRow } from "../../ui/components/ListRow.js";
import { Table } from "../../ui/components/Table.js";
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
    expect(css).toContain(".nb-action-menu__list:focus");
    expect(css).toContain("outline: none;");
    expect(css).toContain("outline: 2px solid transparent;");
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
    // Default trigger is a borderless ghost button with a vertical 3-dot icon.
    expect(trigger.style.getPropertyValue("--nb-btn-bg")).toBe("transparent");
    expect(trigger.style.getPropertyValue("--nb-btn-border")).toBe("");
    expect(trigger.style.padding).toBe("0.3rem");
    const circles = Array.from(trigger.querySelectorAll("svg circle"));
    expect(circles.map((c) => c.getAttribute("cx"))).toEqual(["8", "8", "8"]);
    expect(circles.map((c) => c.getAttribute("cy"))).toEqual(["3.5", "8", "12.5"]);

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
    expect(trigger.style.getPropertyValue("--nb-btn-bg")).toBe(tokens.accent);
    expect(trigger.style.padding).toBe("0.45rem 0.85rem");
    expect(menu.style.getPropertyValue("--nb-menu-min-width")).toBe("21rem");
    const headingId = menu.getAttribute("aria-describedby");
    expect(headingId).toBeTruthy();
    const heading = document.getElementById(headingId as string);
    expect(heading?.getAttribute("role")).toBe("presentation");
    expect(heading?.textContent).toBe("Before going live");
    expect(getItem("Verify domain").className).toContain("nb-action-menu__item--wrap");
  });

  it("scales square padding by size for default icon triggers and preserves button padding for falsy custom triggers", () => {
    const items = [{ label: "Edit", onSelect: vi.fn() }];
    const { rerender } = render(<ActionMenu label="Actions" size="sm" items={items} />);
    expect(getTrigger().style.padding).toBe("0.3rem");

    rerender(<ActionMenu label="Actions" size="md" items={items} />);
    expect(getTrigger().style.padding).toBe("0.45rem");

    rerender(<ActionMenu label="Count" trigger={0} size="sm" items={items} />);
    expect(getTrigger().textContent).toBe("0");
    expect(getTrigger().querySelector("svg")).toBeNull();
    expect(getTrigger().style.padding).toBe("0.3rem 0.6rem");

    rerender(<ActionMenu label="Count" trigger={0} size="md" items={items} />);
    expect(getTrigger().textContent).toBe("0");
    expect(getTrigger().querySelector("svg")).toBeNull();
    expect(getTrigger().style.padding).toBe("0.45rem 0.85rem");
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

  it("handles empty and all-disabled menus safely on open and arrow keys", () => {
    const { rerender } = render(<ActionMenu label="Empty" items={[]} />);
    let trigger = getTrigger();
    let menu = getMenu();
    expect(menu.tabIndex).toBe(-1);
    trigger.focus();
    fireEvent.click(trigger);
    expect(menu.hidden).toBe(false);
    expect(document.activeElement).toBe(menu);
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    fireEvent.keyDown(menu, { key: "Home" });
    fireEvent.keyDown(menu, { key: "End" });
    expect(document.activeElement).toBe(menu);
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);

    rerender(
      <ActionMenu
        label="All disabled"
        items={[{ label: "Locked", disabled: true, onSelect: vi.fn() }, { label: "Info only" }]}
      />,
    );
    trigger = getTrigger();
    menu = getMenu();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(menu.hidden).toBe(false);
    expect(document.activeElement).toBe(menu);
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    fireEvent.keyDown(menu, { key: "Home" });
    fireEvent.keyDown(menu, { key: "End" });
    expect(document.activeElement).toBe(menu);
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it("stops click and activation key propagation inside clickable Table rows and ListRows", () => {
    const onRowClick = vi.fn();
    const onSelect = vi.fn();
    const { unmount } = render(
      <Table
        data={[{ id: "1", name: "Acme" }]}
        rowKey={(row) => row.id}
        onRowClick={onRowClick}
        columns={[
          { key: "name", header: "Name", render: (row) => row.name },
          {
            key: "actions",
            header: "Actions",
            render: () => <ActionMenu label="Row actions" items={[{ label: "Edit", onSelect }]} />,
          },
        ]}
      />,
    );

    const trigger = getTrigger();
    const enterOnTrigger = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(trigger, enterOnTrigger);
    expect(enterOnTrigger.defaultPrevented).toBe(false);
    expect(onRowClick).not.toHaveBeenCalled();

    const spaceOnTrigger = new KeyboardEvent("keydown", {
      key: " ",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(trigger, spaceOnTrigger);
    expect(spaceOnTrigger.defaultPrevented).toBe(false);
    expect(onRowClick).not.toHaveBeenCalled();

    fireEvent.click(trigger);
    expect(getMenu().hidden).toBe(false);
    expect(onRowClick).not.toHaveBeenCalled();

    const edit = getItem("Edit");
    const enterOnItem = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(edit, enterOnItem);
    expect(enterOnItem.defaultPrevented).toBe(false);
    expect(onRowClick).not.toHaveBeenCalled();

    fireEvent.click(edit);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();
    unmount();

    const onListClick = vi.fn();
    const onListSelect = vi.fn();
    render(
      <ListRow
        title="Item"
        interactive
        onClick={onListClick}
        trailing={
          <ActionMenu label="Item actions" items={[{ label: "Open", onSelect: onListSelect }]} />
        }
      />,
    );

    const listTrigger = getTrigger();
    const spaceOnListTrigger = new KeyboardEvent("keydown", {
      key: " ",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(listTrigger, spaceOnListTrigger);
    expect(spaceOnListTrigger.defaultPrevented).toBe(false);
    fireEvent.click(listTrigger);
    fireEvent.click(getItem("Open"));
    expect(onListSelect).toHaveBeenCalledTimes(1);
    expect(onListClick).not.toHaveBeenCalled();
  });

  it("contains forward Tab inside a Drawer when the trigger is the last tabbable control", () => {
    const onClose = vi.fn();
    render(
      <Drawer open onClose={onClose}>
        <Drawer.Header title="Details" onClose={onClose} />
        <Drawer.Body>
          <ActionMenu label="More" items={[{ label: "Edit", onSelect: vi.fn() }]} />
        </Drawer.Body>
      </Drawer>,
    );

    const closeBtn = screen.getByRole("button", { name: "Close" });
    const trigger = getTrigger();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(getItem("Edit"));

    const tabEvent = new KeyboardEvent("keydown", {
      key: "Tab",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(getItem("Edit"), tabEvent);
    expect(tabEvent.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeBtn);
    expect(getMenu().hidden).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
    expect(trigger).toBeDefined();
  });

  it("keeps focus inside an open menu when the focused item is removed and handles Escape from the menu container in a Drawer", () => {
    const onClose = vi.fn();
    const itemsA = [
      { label: "Archive", onSelect: vi.fn() },
      { label: "Review", onSelect: vi.fn() },
    ];
    const itemsB = [{ label: "Review", onSelect: vi.fn() }];
    const { rerender } = render(
      <Drawer open onClose={onClose}>
        <Drawer.Header title="Details" onClose={onClose} />
        <Drawer.Body>
          <ActionMenu label="Item actions" items={itemsA} />
        </Drawer.Body>
      </Drawer>,
    );

    const trigger = getTrigger();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(getItem("Archive"));

    rerender(
      <Drawer open onClose={onClose}>
        <Drawer.Header title="Details" onClose={onClose} />
        <Drawer.Body>
          <ActionMenu label="Item actions" items={itemsB} />
        </Drawer.Body>
      </Drawer>,
    );
    expect(document.activeElement).toBe(getItem("Review"));

    fireEvent.keyDown(getItem("Review"), { key: "Escape" });
    expect(getMenu().hidden).toBe(true);
    expect(onClose).not.toHaveBeenCalled();

    // Removing the last remaining enabled item focuses the menu container itself.
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(getItem("Review"));
    rerender(
      <Drawer open onClose={onClose}>
        <Drawer.Header title="Details" onClose={onClose} />
        <Drawer.Body>
          <ActionMenu label="Item actions" items={[]} />
        </Drawer.Body>
      </Drawer>,
    );
    expect(document.activeElement).toBe(getMenu());
    fireEvent.keyDown(getMenu(), { key: "Escape" });
    expect(getMenu().hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("measures alignment against the nearest scrolling pane rather than only the viewport", () => {
    const innerWidth = window.innerWidth;
    try {
      Object.defineProperty(window, "innerWidth", { value: 1200, configurable: true });
      const { container } = render(
        <div data-pane="" style={{ overflowY: "auto" }}>
          <ActionMenu label="Actions" items={[{ label: "Edit", onSelect: vi.fn() }]} />
        </div>,
      );
      const pane = container.querySelector("[data-pane]") as HTMLElement;
      const root = pane.firstElementChild as HTMLElement;
      const menu = getMenu();
      const trigger = getTrigger();

      // A 480px right-side pane starting at x=720: trigger near pane's left edge clips
      // against the pane even though plenty of viewport sits to the left.
      mockRect(pane, { left: 720, right: 1200, width: 480 });
      mockRect(root, { left: 740, right: 772 });
      mockRect(menu, { width: 176 });
      fireEvent.click(trigger);
      expect(menu.className).toContain("nb-action-menu__list--left");
    } finally {
      Object.defineProperty(window, "innerWidth", { value: innerWidth, configurable: true });
    }
  });

  it("recalculates alignment when minWidth changes while open", () => {
    const innerWidth = window.innerWidth;
    try {
      Object.defineProperty(window, "innerWidth", { value: 720, configurable: true });
      const { container, rerender } = render(
        <ActionMenu
          label="Actions"
          minWidth={176}
          items={[{ label: "Edit", onSelect: vi.fn() }]}
        />,
      );
      const root = container.firstElementChild as HTMLElement;
      const menu = getMenu();
      const trigger = getTrigger();

      mockRect(root, { left: 180, right: 212 });
      mockRect(menu, { width: 176 });
      fireEvent.click(trigger);
      expect(menu.className).toContain("nb-action-menu__list--right");

      mockRect(menu, { width: 320 });
      rerender(
        <ActionMenu
          label="Actions"
          minWidth={320}
          items={[{ label: "Edit", onSelect: vi.fn() }]}
        />,
      );
      expect(menu.className).toContain("nb-action-menu__list--left");
    } finally {
      Object.defineProperty(window, "innerWidth", { value: innerWidth, configurable: true });
    }
  });
});
