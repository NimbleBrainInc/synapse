import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Select } from "../../ui/components/Select.js";
import { tokens } from "../../ui/tokens.js";

afterEach(cleanup);

describe("Select", () => {
  it("renders a native select with options, forwards refs, and reports changes", () => {
    const ref = createRef<HTMLSelectElement>();
    const onChange = vi.fn();
    render(
      <Select ref={ref} aria-label="Status" value="open" onChange={onChange} name="status">
        <option value="open">Open</option>
        <option value="closed">Closed</option>
      </Select>,
    );

    const select = screen.getByLabelText("Status") as HTMLSelectElement;
    expect(select.tagName).toBe("SELECT");
    expect(ref.current).toBe(select);
    expect(select.name).toBe("status");
    expect(select.value).toBe("open");

    fireEvent.change(select, { target: { value: "closed" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("injects the stylesheet once with appearance reset, focus ring, invalid, and disabled rules", () => {
    render(
      <>
        <Select aria-label="First">
          <option value="a">A</option>
        </Select>
        <Select aria-label="Second" variant="toolbar" size="sm">
          <option value="b">B</option>
        </Select>
      </>,
    );

    const styles = document.querySelectorAll("#nb-synapse-select");
    expect(styles).toHaveLength(1);
    const css = styles[0]?.textContent ?? "";
    expect(css).toContain("appearance: none;");
    expect(css).toContain("-webkit-appearance: none;");
    expect(css).toContain("box-sizing: border-box;");
    expect(css).toContain("padding: var(--nb-select-pad-y) var(--nb-select-pad-right)");
    expect(css).toContain(".nb-select-wrap[hidden]");
    expect(css).toContain("display: none;");
    expect(css).toContain(".nb-select:focus-visible");
    expect(css).toContain("var(--nb-select-accent)");
    expect(css).toContain('.nb-select[aria-invalid="true"]');
    expect(css).toContain(".nb-select:disabled");
    expect(css).toContain(".nb-select:disabled + .nb-select__chevron");
    expect(css).toContain("pointer-events: none;");
    expect(css).toContain("color: var(--nb-select-chevron);");
  });

  it("uses an inline currentColor SVG chevron that stays hidden from assistive tech", () => {
    const { container } = render(
      <Select aria-label="Role">
        <option value="admin">Admin</option>
      </Select>,
    );

    const svg = container.querySelector("svg.nb-select__chevron");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
    const path = svg?.querySelector("path");
    expect(path?.getAttribute("stroke")).toBe("currentColor");
  });

  it("applies variant, size, and fullWidth classes and maps surface/spacing tokens", () => {
    const { container, rerender } = render(
      <Select aria-label="Mode" className="custom-wrap" style={{ minWidth: "12rem" }}>
        <option value="a">A</option>
      </Select>,
    );

    let wrap = container.firstElementChild as HTMLElement;
    let select = screen.getByLabelText("Mode");
    expect(wrap.className).toBe("nb-select-wrap custom-wrap");
    expect(wrap.style.minWidth).toBe("12rem");
    expect(select.className).toBe("nb-select nb-select--field nb-select--md");
    expect(wrap.style.getPropertyValue("--nb-select-bg")).toBe(tokens.bg);
    expect(wrap.style.getPropertyValue("--nb-select-chevron")).toBe(tokens.fgMuted);
    expect(wrap.style.getPropertyValue("--nb-select-accent")).toBe(tokens.accent);
    expect(wrap.style.getPropertyValue("--nb-select-danger")).toBe(tokens.danger);
    expect(wrap.style.getPropertyValue("--nb-select-border")).toBe(tokens.border);
    expect(wrap.style.getPropertyValue("--nb-select-border-strong")).toBe(tokens.borderStrong);
    expect(wrap.style.getPropertyValue("--nb-select-border-width")).toBe(tokens.borderWidth);
    expect(wrap.style.getPropertyValue("--nb-select-radius")).toBe(tokens.radiusSm);
    expect(wrap.style.getPropertyValue("--nb-select-pad-y")).toBe("0.45rem");
    expect(wrap.style.getPropertyValue("--nb-select-pad-left")).toBe("0.85rem");
    expect(wrap.style.getPropertyValue("--nb-select-pad-right")).toBe("2.1rem");

    rerender(
      <Select aria-label="Mode" variant="toolbar" size="sm" fullWidth>
        <option value="a">A</option>
      </Select>,
    );

    wrap = container.firstElementChild as HTMLElement;
    select = screen.getByLabelText("Mode");
    expect(wrap.className).toBe("nb-select-wrap nb-select-wrap--full");
    expect(select.className).toBe("nb-select nb-select--toolbar nb-select--sm");
    expect(wrap.style.getPropertyValue("--nb-select-bg")).toBe(tokens.bgSubtle);
    expect(wrap.style.getPropertyValue("--nb-select-pad-y")).toBe("0.3rem");
    expect(wrap.style.getPropertyValue("--nb-select-pad-left")).toBe("0.6rem");
    expect(wrap.style.getPropertyValue("--nb-select-pad-right")).toBe("1.85rem");
  });

  it("supports disabled, required, aria-invalid, and optgroup children", () => {
    render(
      <Select aria-label="Plan" disabled required aria-invalid="true" defaultValue="pro">
        <optgroup label="Paid">
          <option value="pro">Pro</option>
        </optgroup>
      </Select>,
    );

    const select = screen.getByLabelText("Plan") as HTMLSelectElement;
    expect(select.disabled).toBe(true);
    expect(select.required).toBe(true);
    expect(select.getAttribute("aria-invalid")).toBe("true");
    expect(select.value).toBe("pro");
  });

  it("mirrors hidden onto the outer wrapper so the entire control conceals", () => {
    const { container, rerender } = render(
      <Select aria-label="Filter" fullWidth hidden>
        <option value="all">All</option>
      </Select>,
    );

    const wrap = container.firstElementChild as HTMLElement;
    const select = screen.getByLabelText("Filter", { exact: false }) as HTMLSelectElement;
    expect(wrap.hidden).toBe(true);
    expect(select.hidden).toBe(true);

    rerender(
      <Select aria-label="Filter" fullWidth hidden={false}>
        <option value="all">All</option>
      </Select>,
    );

    expect(wrap.hidden).toBe(false);
    expect(select.hidden).toBe(false);
  });
});
