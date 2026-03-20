import { Fragment } from "react";
import { Bell, Menu, Search, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "@/lib/router";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { useDialog } from "../context/DialogContext";
import { useSidebar } from "../context/SidebarContext";
import { useWorkspace } from "../context/WorkspaceContext";
import { useInboxBadge } from "../hooks/useInboxBadge";
import { heartbeatsApi } from "../api/heartbeats";
import { queryKeys } from "../lib/queryKeys";
import { isTodayShellRoute } from "@/lib/today-shell-chrome";
import { buildCommandSearchEventInit, resolveCommandSearchShortcutLabel } from "@/lib/command-shortcut";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function TodayBreadcrumbBar() {
  const { toggleSidebar, isMobile, sidebarOpen } = useSidebar();
  const { selectedWorkspaceId } = useWorkspace();
  const { openNewIssue } = useDialog();
  const inboxBadge = useInboxBadge(selectedWorkspaceId);
  const { data: liveRuns } = useQuery({
    queryKey: queryKeys.liveRuns(selectedWorkspaceId!),
    queryFn: () => heartbeatsApi.liveRunsForCompany(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
    refetchInterval: 10_000,
  });
  const liveRunCount = liveRuns?.length ?? 0;
  const inboxCount = inboxBadge.inbox;
  const searchShortcutLabel = resolveCommandSearchShortcutLabel(window.navigator.platform);

  function openSearch() {
    document.dispatchEvent(new KeyboardEvent("keydown", buildCommandSearchEventInit(window.navigator.platform)));
  }

  return (
    <motion.div
      className="relative flex h-[4.3rem] min-w-0 shrink-0 items-center gap-3 overflow-hidden px-4 md:px-6"
      style={{
        borderBottom: "1px solid color-mix(in oklab, var(--copper-border-idle) 58%, transparent)",
        background:
          "linear-gradient(180deg, color-mix(in oklab, #161311 92%, transparent), color-mix(in oklab, #100e0d 84%, transparent))",
        backdropFilter: "blur(24px) saturate(165%)",
        WebkitBackdropFilter: "blur(24px) saturate(165%)",
        boxShadow:
          "inset 0 1px 0 oklch(1 0 0 / 0.06), inset 0 -1px 0 oklch(1 0 0 / 0.02), 0 18px 38px oklch(0 0 0 / 0.12)",
      }}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className="pointer-events-none absolute inset-x-10 bottom-0 h-7 translate-y-1/2 rounded-full blur-2xl"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in oklab, var(--copper-champagne) 10%, white 4%), transparent)",
          opacity: 0.7,
        }}
      />

      <button
        type="button"
        onClick={toggleSidebar}
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all hover:-translate-y-px"
        style={{
          borderColor: sidebarOpen
            ? "color-mix(in oklab, var(--copper-active) 34%, var(--copper-border-idle))"
            : "color-mix(in oklab, var(--copper-border-idle) 60%, transparent)",
          background: sidebarOpen
            ? "color-mix(in oklab, var(--copper-active) 10%, transparent)"
            : "color-mix(in oklab, white 4%, transparent)",
          color: sidebarOpen ? "var(--copper-champagne)" : "color-mix(in oklab, var(--copper-text) 48%, transparent)",
          boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.05)",
        }}
        aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
      >
        <Menu className="h-4 w-4" />
      </button>

      <Link
        to="/inbox"
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all hover:-translate-y-px"
        style={{
          borderColor: "color-mix(in oklab, var(--copper-border-idle) 60%, transparent)",
          background: "color-mix(in oklab, white 4%, transparent)",
          color: "color-mix(in oklab, var(--copper-text) 48%, transparent)",
          boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.05)",
        }}
        title="Inbox"
      >
        <Bell className="h-4 w-4" />
        <AnimatePresence>
          {inboxCount > 0 ? (
            <motion.span
              key={inboxCount}
              initial={{ scale: 1.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 520, damping: 24 }}
              className="absolute -right-0.5 -top-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full px-1 text-[9px] font-bold tabular-nums"
              style={{
                background: inboxBadge.failedRuns > 0 ? "var(--destructive)" : "var(--copper-active)",
                color: "white",
                boxShadow: "0 0 0 1.5px #110f0d",
              }}
            >
              {inboxCount > 99 ? "99+" : inboxCount}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </Link>

      <AnimatePresence>
        {liveRunCount > 0 ? (
          <motion.div
            key="live-indicator"
            initial={{ opacity: 0, x: -8, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="hidden shrink-0 items-center gap-2 rounded-full border px-3 py-2 md:flex"
            style={{
              borderColor: "color-mix(in oklab, var(--copper-active) 24%, transparent)",
              background:
                "linear-gradient(180deg, color-mix(in oklab, var(--copper-active) 11%, transparent), color-mix(in oklab, white 3%, transparent))",
            }}
            title={`${liveRunCount} agent${liveRunCount === 1 ? "" : "s"} running`}
          >
            <span className="today-copper-pulse-dot" aria-hidden="true" />
            <Zap className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--copper-active)" }} />
            <span className="text-[11px] font-semibold tabular-nums" style={{ color: "var(--copper-active)" }}>
              {liveRunCount} live
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex-1" />

      {!isMobile ? (
        <button
          type="button"
          onClick={openSearch}
          className="hidden items-center gap-2 rounded-full border px-4 py-2 text-[12px] transition-all md:flex"
          style={{
            borderColor: "color-mix(in oklab, var(--copper-border-idle) 62%, transparent)",
            background:
              "linear-gradient(180deg, color-mix(in oklab, white 6%, transparent), color-mix(in oklab, white 3%, transparent))",
            color: "color-mix(in oklab, var(--copper-text) 54%, transparent)",
            boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.06)",
          }}
          title={`Search (${searchShortcutLabel})`}
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span>Search</span>
          <span className="text-[10px] font-mono opacity-60">{searchShortcutLabel}</span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => openNewIssue()}
        className="flex items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-semibold transition-all hover:-translate-y-px"
        style={{
          borderColor: "color-mix(in oklab, var(--copper-smoked) 42%, transparent)",
          background:
            "linear-gradient(135deg, color-mix(in oklab, var(--copper-smoked) 34%, transparent), color-mix(in oklab, var(--copper-active) 18%, transparent))",
          color: "var(--copper-champagne)",
          boxShadow: "0 10px 22px oklch(0 0 0 / 0.14), inset 0 1px 0 oklch(1 0 0 / 0.08)",
        }}
      >
        <span className="text-[15px] leading-none">+</span>
        <span className="hidden sm:inline">New task</span>
      </button>
    </motion.div>
  );
}

function DefaultBreadcrumbBar() {
  const { breadcrumbs } = useBreadcrumbs();
  const { toggleSidebar, isMobile } = useSidebar();

  if (breadcrumbs.length === 0) return null;

  const menuButton = isMobile ? (
    <Button
      variant="ghost"
      size="icon-sm"
      className="mr-2 shrink-0"
      onClick={toggleSidebar}
      aria-label="Open sidebar"
    >
      <Menu className="h-5 w-5" />
    </Button>
  ) : null;

  if (breadcrumbs.length === 1) {
    return (
      <div
        className="liquid-glass-shell-strip flex h-12 min-w-0 shrink-0 items-center overflow-hidden px-4 md:px-6"
        style={{ borderBottom: "1px solid var(--copper-border-idle)" }}
      >
        {menuButton}
        <h1 className="truncate text-sm font-semibold uppercase tracking-wider">
          {breadcrumbs[0].label}
        </h1>
      </div>
    );
  }

  return (
    <div
      className="liquid-glass-shell-strip flex h-12 min-w-0 shrink-0 items-center overflow-hidden px-4 md:px-6"
      style={{ borderBottom: "1px solid var(--copper-border-idle)" }}
    >
      {menuButton}
      <Breadcrumb className="min-w-0 overflow-hidden">
        <BreadcrumbList className="flex-nowrap">
          {breadcrumbs.map((crumb, i) => {
            const isLast = i === breadcrumbs.length - 1;
            return (
              <Fragment key={i}>
                {i > 0 ? <BreadcrumbSeparator /> : null}
                <BreadcrumbItem className={isLast ? "min-w-0" : "shrink-0"}>
                  {isLast || !crumb.href ? (
                    <BreadcrumbPage className="truncate">{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link to={crumb.href}>{crumb.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

export function BreadcrumbBar() {
  const location = useLocation();
  if (isTodayShellRoute(location.pathname)) {
    return <TodayBreadcrumbBar />;
  }
  return <DefaultBreadcrumbBar />;
}
