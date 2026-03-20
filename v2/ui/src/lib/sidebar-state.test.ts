// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  SIDEBAR_DESKTOP_OPEN_STORAGE_KEY,
  deserializeDesktopSidebarOpen,
  resolveInitialSidebarState,
  resolveSidebarOpenForViewport,
  serializeDesktopSidebarOpen,
} from "./sidebar-state";

describe("sidebar state", () => {
  it("defaults to an open sidebar on desktop when no preference is stored", () => {
    expect(resolveInitialSidebarState({ innerWidth: 1280, storedDesktopOpen: null })).toEqual({
      isMobile: false,
      sidebarOpen: true,
    });
  });

  it("respects the stored desktop preference on desktop", () => {
    expect(resolveInitialSidebarState({ innerWidth: 1280, storedDesktopOpen: false })).toEqual({
      isMobile: false,
      sidebarOpen: false,
    });
  });

  it("always starts closed on mobile even if desktop was previously open", () => {
    expect(resolveInitialSidebarState({ innerWidth: 480, storedDesktopOpen: true })).toEqual({
      isMobile: true,
      sidebarOpen: false,
    });
  });

  it("closes on mobile and restores the desktop preference when returning to desktop", () => {
    expect(resolveSidebarOpenForViewport({ isMobile: true, storedDesktopOpen: true })).toBe(false);
    expect(resolveSidebarOpenForViewport({ isMobile: false, storedDesktopOpen: false })).toBe(false);
    expect(resolveSidebarOpenForViewport({ isMobile: false, storedDesktopOpen: null })).toBe(true);
  });

  it("serializes the desktop preference in a stable format", () => {
    expect(SIDEBAR_DESKTOP_OPEN_STORAGE_KEY).toBe("paperclip.sidebar.desktopOpen");
    expect(serializeDesktopSidebarOpen(true)).toBe("open");
    expect(serializeDesktopSidebarOpen(false)).toBe("closed");
    expect(deserializeDesktopSidebarOpen("open")).toBe(true);
    expect(deserializeDesktopSidebarOpen("closed")).toBe(false);
    expect(deserializeDesktopSidebarOpen("other")).toBeNull();
  });
});
