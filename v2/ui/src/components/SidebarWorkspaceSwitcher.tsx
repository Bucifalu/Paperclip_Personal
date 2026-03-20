import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronDown, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { cn } from "@/lib/utils";

function workspaceInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function SidebarWorkspaceSwitcher({
  direction = "down",
  integrated = false,
}: {
  direction?: "down" | "up";
  integrated?: boolean;
}) {
  const navigate = useNavigate();
  const { workspaces, selectedWorkspaceId, selectedWorkspace, setSelectedWorkspaceId } = useWorkspace();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const integratedUp = integrated && direction === "up";

  const initials = selectedWorkspace ? workspaceInitials(selectedWorkspace.name) : "WS";

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function selectWorkspace(id: string) {
    setSelectedWorkspaceId(id, { source: "manual" });
    setOpen(false);
    navigate("/today");
  }

  const menu = (
    <motion.div
      initial={{ opacity: 0, y: direction === "up" ? 4 : -4, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: direction === "up" ? 4 : -4, scale: 0.985 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "overflow-hidden border py-1",
        integratedUp
          ? "mb-1.5 w-full rounded-md"
          : direction === "up"
            ? "absolute bottom-full left-0 z-[60] mb-2 min-w-[15rem] rounded-md shadow-xl"
            : "absolute left-0 top-full z-[60] mt-2 min-w-[15rem] rounded-md shadow-xl",
      )}
      style={{
        background: integratedUp
          ? "linear-gradient(180deg, color-mix(in oklab, white 4%, transparent), color-mix(in oklab, #161311 98%, transparent))"
          : "linear-gradient(180deg, color-mix(in oklab, #1a1614 100%, transparent), color-mix(in oklab, #141110 100%, transparent))",
        borderColor: "color-mix(in oklab, var(--copper-border-idle) 88%, white 4%)",
        boxShadow: integratedUp
          ? "inset 0 1px 0 oklch(1 0 0 / 0.03)"
          : "0 8px 32px color-mix(in oklab, black 60%, transparent)",
      }}
    >
      {workspaces.map((ws) => {
        const isSelected = ws.id === selectedWorkspaceId;
        const wsInitials = workspaceInitials(ws.name);
        return (
          <button
            key={ws.id}
            onClick={() => selectWorkspace(ws.id)}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors"
            style={{
              color: isSelected ? "var(--copper-text)" : "color-mix(in oklab, var(--copper-text) 75%, transparent)",
              background: isSelected ? "color-mix(in oklab, white 8%, transparent)" : "transparent",
            }}
            onMouseEnter={(e) => {
              if (!isSelected) {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "color-mix(in oklab, white 4%, transparent)";
              }
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = isSelected
                ? "color-mix(in oklab, white 8%, transparent)"
                : "transparent";
            }}
          >
            <div
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-[10px] font-bold"
              style={{
                background: "color-mix(in oklab, var(--copper-active) 14%, transparent)",
                border: "1px solid color-mix(in oklab, var(--copper-active) 20%, var(--copper-border-idle))",
                color: "var(--copper-text)",
              }}
            >
              {wsInitials}
            </div>
            <span className="min-w-0 flex-1 truncate font-medium">{ws.name}</span>
            {isSelected ? (
              <Check className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--copper-active)" }} />
            ) : null}
          </button>
        );
      })}

      <div
        className="mx-2 my-1 border-t"
        style={{ borderColor: "color-mix(in oklab, var(--copper-border-idle) 60%, transparent)" }}
      />

      <button
        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors"
        style={{ color: "color-mix(in oklab, var(--copper-text) 55%, transparent)" }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.color = "var(--copper-text)";
          (e.currentTarget as HTMLButtonElement).style.background =
            "color-mix(in oklab, white 5%, transparent)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.color =
            "color-mix(in oklab, var(--copper-text) 55%, transparent)";
          (e.currentTarget as HTMLButtonElement).style.background = "transparent";
        }}
        onClick={() => {
          setOpen(false);
          navigate("/workspace/settings");
        }}
      >
        <Plus className="h-3.5 w-3.5 shrink-0" />
        <span>Add workspace</span>
      </button>
    </motion.div>
  );

  return (
    <div ref={ref} className="relative w-full">
      <AnimatePresence>{open && integratedUp ? menu : null}</AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 rounded-md px-2 py-2 transition-colors"
        style={{
          color: "var(--copper-text)",
          background: open ? "color-mix(in oklab, white 6%, transparent)" : "transparent",
          boxShadow: "none",
        }}
      >
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border text-xs font-bold transition-colors"
          style={{
            borderColor: open
              ? "color-mix(in oklab, var(--copper-active) 34%, var(--copper-border-idle))"
              : "color-mix(in oklab, var(--copper-active) 24%, var(--copper-border-idle))",
            background: open
              ? "color-mix(in oklab, var(--copper-active) 20%, transparent)"
              : "color-mix(in oklab, var(--copper-active) 14%, transparent)",
            color: "var(--copper-text)",
          }}
        >
          {initials}
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-between">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold" style={{ color: "var(--copper-text)" }}>
              {selectedWorkspace?.name ?? "Workspace"}
            </p>
            <p
              className="truncate text-[11px]"
              style={{ color: "color-mix(in oklab, var(--copper-text) 44%, transparent)" }}
            >
              {selectedWorkspace?.issuePrefix ?? "-"}
            </p>
          </div>
          <ChevronDown
            className="ml-1 h-3.5 w-3.5 shrink-0 transition-transform"
            style={{
              color: "color-mix(in oklab, var(--copper-text) 50%, transparent)",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
            }}
          />
        </div>
      </button>

      <AnimatePresence>{open && !integratedUp ? menu : null}</AnimatePresence>
    </div>
  );
}
