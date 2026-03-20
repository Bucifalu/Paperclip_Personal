import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Dot, FolderOpen } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/timeAgo";
import type {
  InboxItemKind,
  InboxSidebarGroup,
  InboxSourceId,
  MixedInboxItem,
} from "@/lib/inbox";

interface InboxSidebarProps {
  sidebar: {
    general: InboxSidebarGroup | null;
    projects: InboxSidebarGroup[];
  };
  selectedSourceId: InboxSourceId;
  selectedItemId?: string | null;
  onSelectSource: (sourceId: InboxSourceId) => void;
  onSelectItem: (item: MixedInboxItem) => void;
}

const KIND_DOT: Record<InboxItemKind, string> = {
  alert: "#e05b5b",
  failed_run: "#e05b5b",
  approval: "#C57A4A",
  join_request: "#C57A4A",
  activity: "#3b82f6",
};

function InboxGlyph({ active }: { active?: boolean }) {
  return (
    <svg
      viewBox="0 0 18 18"
      className="h-[15px] w-[15px] shrink-0"
      fill="none"
      stroke={active ? "var(--copper-active)" : "currentColor"}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 5.5h11" />
      <path d="M3.5 9h11" />
      <path d="M3.5 12.5h7.5" />
    </svg>
  );
}

function SidebarItemRow({
  item,
  selected,
  entering,
  onClick,
}: {
  item: MixedInboxItem;
  selected: boolean;
  entering: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      layout
      initial={entering ? { opacity: 0, x: -8 } : false}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 py-1.5 pl-8 pr-2 text-left text-[13px] transition-colors",
        selected
          ? "text-[var(--copper-text)]"
          : "text-[color:color-mix(in_oklab,var(--copper-text)_58%,transparent)] hover:text-[var(--copper-text)]",
      )}
      style={selected ? { background: "rgba(255,255,255,0.03)" } : undefined}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ background: KIND_DOT[item.kind] }}
      />
      <span className="min-w-0 flex-1 truncate">{item.title}</span>
      <span
        className="shrink-0 text-[11px] tabular-nums"
        style={{
          color:
            "color-mix(in oklab, var(--copper-text) 34%, transparent)",
        }}
      >
        {timeAgo(item.timestamp)}
      </span>
    </motion.button>
  );
}

function GroupHeader({
  label,
  count,
  selected,
  highlighted,
  expanded,
  icon,
  onSelect,
  onToggle,
}: {
  label: string;
  count: number;
  selected: boolean;
  highlighted?: boolean;
  expanded?: boolean;
  icon?: React.ReactNode;
  onSelect: () => void;
  onToggle?: () => void;
}) {
  return (
    <motion.div
      animate={
        highlighted
          ? {
              backgroundColor: [
                "rgba(197,122,74,0)",
                "rgba(197,122,74,0.08)",
                "rgba(197,122,74,0)",
              ],
            }
          : undefined
      }
      transition={{ duration: 1.2, ease: "easeOut" }}
      className="rounded-xl"
    >
      <div className="flex items-center">
        <button
          type="button"
          onClick={onSelect}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-2 text-left text-[13px] font-medium transition-colors",
            selected
              ? "text-[var(--copper-champagne)]"
              : "text-[color:color-mix(in_oklab,var(--copper-text)_58%,transparent)] hover:text-[var(--copper-text)]",
          )}
        >
          {icon ?? <FolderOpen className="h-3.5 w-3.5 shrink-0 opacity-65" />}
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <span
            className="shrink-0 text-[11px] tabular-nums"
            style={{
              color: selected
                ? "var(--copper-champagne)"
                : "color-mix(in oklab, var(--copper-text) 38%, transparent)",
            }}
          >
            {count}
          </span>
        </button>
        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[color:color-mix(in_oklab,var(--copper-text)_42%,transparent)] hover:text-[var(--copper-text)]"
            aria-label={expanded ? "Collapse project" : "Expand project"}
          >
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        ) : null}
      </div>
    </motion.div>
  );
}

export function InboxSidebar({
  sidebar,
  selectedSourceId,
  selectedItemId,
  onSelectSource,
  onSelectItem,
}: InboxSidebarProps) {
  const [expandedProjectIds, setExpandedProjectIds] = useState<Set<string>>(
    () => new Set(sidebar.projects.map((group) => group.source.id)),
  );
  const [highlightedProjects, setHighlightedProjects] = useState<Set<string>>(
    new Set(),
  );
  const [enteringItemIds, setEnteringItemIds] = useState<Set<string>>(new Set());
  const previousProjectLatestRef = useRef<Map<string, string>>(new Map());
  const previousItemIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setExpandedProjectIds((previous) => {
      const next = new Set(previous);
      for (const group of sidebar.projects) {
        if (!next.has(group.source.id)) {
          next.add(group.source.id);
        }
      }
      return next;
    });
  }, [sidebar.projects]);

  useEffect(() => {
    const nextProjectLatest = new Map<string, string>();
    const nextHighlights = new Set<string>();
    const nextEntering = new Set<string>();

    for (const group of sidebar.projects) {
      const latestItemId = group.items[0]?.id;
      if (latestItemId) {
        nextProjectLatest.set(group.source.id, latestItemId);
      }
      const previousLatest = previousProjectLatestRef.current.get(group.source.id);
      if (previousLatest && latestItemId && previousLatest !== latestItemId) {
        nextHighlights.add(group.source.id);
      }
      for (const item of group.items) {
        if (!previousItemIdsRef.current.has(item.id) && previousItemIdsRef.current.size > 0) {
          nextEntering.add(item.id);
        }
      }
    }

    if (nextHighlights.size > 0) {
      setHighlightedProjects(nextHighlights);
      const timeout = window.setTimeout(() => {
        setHighlightedProjects(new Set());
      }, 1200);
      previousProjectLatestRef.current = nextProjectLatest;
      previousItemIdsRef.current = new Set(sidebar.projects.flatMap((group) => group.items.map((item) => item.id)));
      return () => window.clearTimeout(timeout);
    }

    if (nextEntering.size > 0) {
      setEnteringItemIds(nextEntering);
      const timeout = window.setTimeout(() => {
        setEnteringItemIds(new Set());
      }, 900);
      previousProjectLatestRef.current = nextProjectLatest;
      previousItemIdsRef.current = new Set(sidebar.projects.flatMap((group) => group.items.map((item) => item.id)));
      return () => window.clearTimeout(timeout);
    }

    previousProjectLatestRef.current = nextProjectLatest;
    previousItemIdsRef.current = new Set(
      sidebar.projects.flatMap((group) => group.items.map((item) => item.id)),
    );
  }, [sidebar.projects]);

  const generalItems = sidebar.general?.items ?? [];
  const selectedProjectSource = useMemo(
    () => sidebar.projects.find((group) => group.source.id === selectedSourceId) ?? null,
    [sidebar.projects, selectedSourceId],
  );

  return (
    <aside
      className="flex w-full shrink-0 flex-col border-b px-4 py-4 md:w-[280px] md:border-b-0 md:border-r md:px-4"
      style={{
        borderColor:
          "color-mix(in oklab, var(--copper-border-idle) 36%, transparent)",
        background: "color-mix(in oklab, #1e1a18 76%, transparent)",
      }}
    >
      <p
        className="px-2 text-[11px] font-semibold"
        style={{
          color: "color-mix(in oklab, var(--copper-text) 34%, transparent)",
        }}
      >
        Inbox
      </p>

      {sidebar.general ? (
        <div className="mt-3">
          <GroupHeader
            label={sidebar.general.source.label}
            count={sidebar.general.source.count}
            selected={selectedSourceId === "general"}
            icon={<InboxGlyph active={selectedSourceId === "general"} />}
            onSelect={() => onSelectSource("general")}
          />
          <div className="mt-1">
            <AnimatePresence initial={false}>
              {generalItems.map((item) => (
                <SidebarItemRow
                  key={item.id}
                  item={item}
                  selected={selectedItemId === item.id}
                  entering={enteringItemIds.has(item.id)}
                  onClick={() => onSelectItem(item)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      ) : null}

      {sidebar.projects.length > 0 ? (
        <div className="mt-5">
          <p
            className="px-2 text-[11px] font-semibold"
            style={{
              color:
                "color-mix(in oklab, var(--copper-text) 34%, transparent)",
            }}
          >
            Projects
          </p>
          <div className="mt-2 space-y-1.5">
            {sidebar.projects.map((group) => {
              const expanded = expandedProjectIds.has(group.source.id);
              const projectSelected = selectedSourceId === group.source.id;

              return (
                <div key={group.source.id}>
                  <GroupHeader
                    label={group.source.label}
                    count={group.source.count}
                    selected={projectSelected}
                    highlighted={highlightedProjects.has(group.source.id)}
                    expanded={expanded}
                    onSelect={() => onSelectSource(group.source.id)}
                    onToggle={() =>
                      setExpandedProjectIds((previous) => {
                        const next = new Set(previous);
                        if (next.has(group.source.id)) {
                          next.delete(group.source.id);
                        } else {
                          next.add(group.source.id);
                        }
                        return next;
                      })
                    }
                  />
                  <AnimatePresence initial={false}>
                    {expanded ? (
                      <motion.div
                        key={`${group.source.id}-items`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        {group.items.map((item) => (
                          <SidebarItemRow
                            key={item.id}
                            item={item}
                            selected={selectedItemId === item.id}
                            entering={enteringItemIds.has(item.id)}
                            onClick={() => onSelectItem(item)}
                          />
                        ))}
                        {group.hiddenCount > 0 ? (
                          <button
                            type="button"
                            className="flex w-full items-center gap-1 py-1.5 pl-8 pr-2 text-left text-[12px] text-[color:color-mix(in_oklab,var(--copper-text)_40%,transparent)] hover:text-[var(--copper-text)]"
                            onClick={() => onSelectSource(group.source.id)}
                          >
                            <Dot className="h-3 w-3" />
                            See all ({group.hiddenCount})
                          </button>
                        ) : null}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {selectedProjectSource && !expandedProjectIds.has(selectedProjectSource.source.id) ? (
        <div className="mt-3 px-2 text-[12px] text-[color:color-mix(in_oklab,var(--copper-text)_38%,transparent)]">
          {selectedProjectSource.source.label} selected
        </div>
      ) : null}
    </aside>
  );
}
