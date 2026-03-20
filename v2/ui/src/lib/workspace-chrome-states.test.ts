// @vitest-environment node

import { describe, expect, it } from "vitest";
import { resolveWorkspaceChromeState } from "./workspace-chrome-states";

describe("workspace chrome states", () => {
  it("uses copper edge treatment for selected nav instead of flat fill", () => {
    const selected = resolveWorkspaceChromeState("nav", "selected");
    expect(selected.usesFlatFill).toBe(false);
    expect(selected.edgeColor).toBe("var(--copper-border-focus)");
    expect(selected.innerRim).toBe(true);
  });

  it("keeps live indicators available without dominating labels", () => {
    const live = resolveWorkspaceChromeState("nav", "live");
    expect(live.liveDotColor).toBe("var(--copper-active)");
    expect(live.labelEmphasis).toBeLessThan(1);
  });

  it("shares accent logic between nav and rail on hover and selection", () => {
    const navSelected = resolveWorkspaceChromeState("nav", "selected");
    const railSelected = resolveWorkspaceChromeState("rail", "selected");
    const navHover = resolveWorkspaceChromeState("nav", "hover");
    const railHover = resolveWorkspaceChromeState("rail", "hover");

    expect(navSelected.edgeColor).toBe(railSelected.edgeColor);
    expect(navSelected.innerRim).toBe(railSelected.innerRim);
    expect(navHover.edgeColor).toBe(railHover.edgeColor);
  });
});
