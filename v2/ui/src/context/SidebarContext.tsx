import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  SIDEBAR_DESKTOP_OPEN_STORAGE_KEY,
  deserializeDesktopSidebarOpen,
  resolveInitialSidebarState,
  resolveSidebarOpenForViewport,
  MOBILE_BREAKPOINT,
  serializeDesktopSidebarOpen,
} from "@/lib/sidebar-state";

interface SidebarContextValue {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  isMobile: boolean;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isMobile, setIsMobile] = useState(() => {
    const storedDesktopOpen = deserializeDesktopSidebarOpen(
      window.localStorage.getItem(SIDEBAR_DESKTOP_OPEN_STORAGE_KEY),
    );
    return resolveInitialSidebarState({
      innerWidth: window.innerWidth,
      storedDesktopOpen,
    }).isMobile;
  });
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const storedDesktopOpen = deserializeDesktopSidebarOpen(
      window.localStorage.getItem(SIDEBAR_DESKTOP_OPEN_STORAGE_KEY),
    );
    return resolveInitialSidebarState({
      innerWidth: window.innerWidth,
      storedDesktopOpen,
    }).sidebarOpen;
  });

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      const storedDesktopOpen = deserializeDesktopSidebarOpen(
        window.localStorage.getItem(SIDEBAR_DESKTOP_OPEN_STORAGE_KEY),
      );
      setSidebarOpen(resolveSidebarOpenForViewport({ isMobile: e.matches, storedDesktopOpen }));
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    window.localStorage.setItem(
      SIDEBAR_DESKTOP_OPEN_STORAGE_KEY,
      serializeDesktopSidebarOpen(sidebarOpen),
    );
  }, [isMobile, sidebarOpen]);

  const toggleSidebar = useCallback(() => setSidebarOpen((v) => !v), []);

  return (
    <SidebarContext.Provider value={{ sidebarOpen, setSidebarOpen, toggleSidebar, isMobile }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return ctx;
}
