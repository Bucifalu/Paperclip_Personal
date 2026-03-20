export const MOBILE_BREAKPOINT = 768;
export const SIDEBAR_DESKTOP_OPEN_STORAGE_KEY = "paperclip.sidebar.desktopOpen";

export function serializeDesktopSidebarOpen(open: boolean) {
  return open ? "open" : "closed";
}

export function deserializeDesktopSidebarOpen(raw: string | null) {
  if (raw === "open") return true;
  if (raw === "closed") return false;
  return null;
}

export function resolveInitialSidebarState({
  innerWidth,
  storedDesktopOpen,
}: {
  innerWidth: number;
  storedDesktopOpen: boolean | null;
}) {
  const isMobile = innerWidth < MOBILE_BREAKPOINT;
  return {
    isMobile,
    sidebarOpen: resolveSidebarOpenForViewport({ isMobile, storedDesktopOpen }),
  };
}

export function resolveSidebarOpenForViewport({
  isMobile,
  storedDesktopOpen,
}: {
  isMobile: boolean;
  storedDesktopOpen: boolean | null;
}) {
  if (isMobile) return false;
  return storedDesktopOpen ?? true;
}
