import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Paperclip } from "lucide-react";
import type {
  Agent,
  TodayAgentInboxItem,
  TodayFocusItem,
  TodayTaskSummary,
} from "@paperclipai/shared";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { conversationsApi } from "@/api/conversations";
import { Link } from "@/lib/router";
import { formatTodayGreeting } from "@/lib/today-greeting";
import { cn, relativeTime } from "@/lib/utils";
import { sortFocusItems } from "@/lib/today-layout";
import { TODAY_QUICK_ENTRY } from "@/lib/today-shell-chrome";
import {
  DEFAULT_QUICK_ENTRY_NOTICE,
  QUICK_ENTRY_TYPING_CONFIG,
  resolveQuickEntryTypingFrame,
  resolveQuickEntryVisualState,
  type QuickEntryState,
} from "@/lib/today-quick-entry";

interface TodayStitchWorkspaceProps {
  workspaceId: string;
  agents: Agent[];
  noteBody: string;
  noteDate: string;
  noteSaving?: boolean;
  onChangeNote: (body: string) => void;
  onSaveNote: () => void;
  tasks: TodayTaskSummary[];
  focusItems: TodayFocusItem[];
  focusSaving?: boolean;
  onCreateFocus: (title: string) => void;
  onToggleFocus: (item: TodayFocusItem) => void;
  onDeleteFocus: (item: TodayFocusItem) => void;
  updates: TodayAgentInboxItem[];
}

function StitchIcon({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("material-symbols-outlined", className)} aria-hidden="true">
      {name}
    </span>
  );
}

function TaskTone(task: TodayTaskSummary) {
  if (task.status === "done") {
    return {
      bubble: "rgba(34, 197, 94, 0.1)",
      icon: "#22c55e",
      iconName: "done_all",
      statusLabel: "REVIEW",
    };
  }

  return {
    bubble: "rgba(184, 117, 50, 0.1)",
    icon: "var(--copper-active)",
    iconName: "progress_activity",
    statusLabel: "ACTIVE",
  };
}

function toDate(value: Date | string | null | undefined) {
  if (!value) return null;
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatTaskSubtitle(task: TodayTaskSummary) {
  const parts = [
    task.taskType ? task.taskType.replaceAll("_", " ") : "Task",
    task.priority,
  ];
  const dueAt = toDate(task.dueAt);
  if (dueAt) {
    parts.push(`Due ${dueAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`);
  }
  return parts.join(" - ");
}

function formatUpdateSummary(item: TodayAgentInboxItem) {
  if (item.summary) return item.summary;
  if (item.kind.includes("report")) return "System generated report";
  return item.title;
}

function updateIcon(kind: string) {
  if (kind.includes("chat") || kind.includes("reply")) return { name: "chat", tone: "#60a5fa" };
  if (kind.includes("report")) return { name: "description", tone: "var(--copper-active)" };
  if (kind.includes("blocked") || kind.includes("fail")) return { name: "warning", tone: "var(--copper-active)" };
  return { name: "smart_toy", tone: "var(--copper-active)" };
}

function agentLabel(agent: Agent) {
  return agent.title?.trim() || agent.role.replaceAll("_", " ");
}

function agentStatusLabel(agent: Agent) {
  return agent.status.replaceAll("_", " ");
}

function useMouseSheen(sizePx: number, alpha: number) {
  const pointerX = useMotionValue(sizePx * 0.5);
  const pointerY = useMotionValue(sizePx * 0.45);
  const springX = useSpring(pointerX, { stiffness: 320, damping: 34, mass: 0.18 });
  const springY = useSpring(pointerY, { stiffness: 320, damping: 34, mass: 0.18 });
  const glow = useMotionTemplate`radial-gradient(${sizePx}px circle at ${springX}px ${springY}px, rgba(226, 195, 166, ${alpha}), transparent 72%)`;

  function onPointerMove(event: React.PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(event.clientX - rect.left);
    pointerY.set(event.clientY - rect.top);
  }

  function onPointerLeave(event: React.PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(rect.width * 0.5);
    pointerY.set(rect.height * 0.45);
  }

  return { glow, onPointerMove, onPointerLeave };
}

export function ReactiveGlassButton({
  children,
  className,
  variant = "secondary",
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary";
}) {
  const { glow, onPointerMove, onPointerLeave } = useMouseSheen(
    140,
    variant === "primary" ? 0.18 : 0.1,
  );
  const backgroundImage =
    variant === "primary"
      ? useMotionTemplate`${glow}, linear-gradient(180deg, rgba(197, 122, 74, 0.42), rgba(121, 76, 48, 0.3))`
      : useMotionTemplate`${glow}, linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.02))`;

  return (
    <motion.button
      type="button"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.985 }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        "today-stitch-glass-button",
        variant === "primary"
          ? "today-stitch-glass-button-primary"
          : "today-stitch-glass-button-secondary",
        className,
      )}
      style={{ backgroundImage }}
      {...props}
    >
      {children}
    </motion.button>
  );
}

function ReactiveIconButton({
  icon,
  label,
  active = false,
  className,
  quiet = false,
  ...props
}: {
  active?: boolean;
  className?: string;
  icon: string;
  label: string;
  quiet?: boolean;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
}) {
  const { glow, onPointerMove, onPointerLeave } = useMouseSheen(
    86,
    active ? 0.16 : 0.11,
  );
  const animatedBackgroundImage =
    useMotionTemplate`${glow}, linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.025))`;
  const backgroundImage = quiet ? "none" : animatedBackgroundImage;

  return (
    <motion.button
      type="button"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        "today-stitch-icon-button",
        active && "today-stitch-icon-button-active",
        className,
      )}
      style={{ backgroundImage }}
      aria-label={label}
      {...props}
    >
      <StitchIcon name={icon} className="text-[19px]" />
    </motion.button>
  );
}

function TalkToAgentComposer({
  workspaceId,
  agents,
}: {
  workspaceId: string;
  agents: Agent[];
}) {
  const navigate = useNavigate();
  const [composerValue, setComposerValue] = useState("");
  const [composerState, setComposerState] = useState<QuickEntryState>("idle");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [agentMenuOpen, setAgentMenuOpen] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [composerNotice, setComposerNotice] = useState<string | null>(null);
  const [iconPulseKey, setIconPulseKey] = useState(0);
  const [typingElapsedMs, setTypingElapsedMs] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const composerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const agentMenuRef = useRef<HTMLDivElement | null>(null);
  const wasFocusedRef = useRef(false);
  const composerVisual = resolveQuickEntryVisualState(composerState);
  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId) ?? null;
  const isFocused = composerState === "focus" || composerState === "sending";
  const showAnimatedPrompt = composerValue.length === 0 && !isFocused;
  const { glow, onPointerMove, onPointerLeave } = useMouseSheen(
    220,
    composerState === "hover" ? 0.11 : composerState === "sending" ? 0.18 : 0.08,
  );
  const composerBackground =
    useMotionTemplate`${glow}, linear-gradient(180deg, ${
      composerState === "idle"
        ? "rgba(22, 21, 20, 0.98), rgba(14, 13, 12, 0.96)"
      : "rgba(31, 30, 29, 0.95), rgba(20, 19, 18, 0.92)"
    })`;
  const typingFrame = prefersReducedMotion
    ? {
        text: TODAY_QUICK_ENTRY.prompt,
        isComplete: true,
        showCursor: true,
      }
    : resolveQuickEntryTypingFrame(TODAY_QUICK_ENTRY.prompt, typingElapsedMs);

  function syncTextareaHeight() {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "0px";
    node.style.height = `${Math.min(node.scrollHeight, 108)}px`;
  }

  function focusComposer() {
    if (composerState !== "sending") setComposerState("focus");
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
      syncTextareaHeight();
    });
  }

  function resetNotice() {
    setComposerNotice(null);
  }

  function handleFiles(files: FileList | null) {
    const next = files ? Array.from(files) : [];
    setAttachedFiles(next);
    setComposerNotice(
      next.length === 0
        ? null
        : next.length === 1
          ? `${next[0]!.name} attached`
          : `${next.length} files attached`,
    );
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function sendComposerPrompt() {
    if (composerState === "sending" || composerValue.trim().length === 0) return;

    const text = composerValue.trim();
    const agentId = selectedAgentId ?? agents[0]?.id ?? null;

    setComposerState("sending");
    setAgentMenuOpen(false);
    setComposerNotice(
      `Starting chat${selectedAgent ? ` with ${selectedAgent.name}` : ""}...`,
    );

    try {
      const conversation = await conversationsApi.create(workspaceId, {
        agentId,
        title: text.slice(0, 160),
      });
      navigate(`/chats?id=${conversation.id}`);
    } catch {
      setComposerState("focus");
      setComposerNotice("Failed to start chat — please try again.");
      window.requestAnimationFrame(() => {
        syncTextareaHeight();
        textareaRef.current?.focus();
      });
    }
  }

  useEffect(() => {
    syncTextareaHeight();
  }, [composerValue]);

  useEffect(() => {
    if (isFocused && !wasFocusedRef.current) {
      setIconPulseKey((k) => k + 1);
    }
    wasFocusedRef.current = isFocused;
  }, [isFocused]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();

    mediaQuery.addEventListener?.("change", updatePreference);
    return () => mediaQuery.removeEventListener?.("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!showAnimatedPrompt || prefersReducedMotion) {
      setTypingElapsedMs(0);
      return;
    }

    const startAt = window.performance.now();
    const intervalMs = Math.max(40, Math.floor(QUICK_ENTRY_TYPING_CONFIG.charIntervalMs * 0.75));
    let intervalId = 0;

    const tick = () => {
      const nextElapsedMs = window.performance.now() - startAt;
      setTypingElapsedMs(nextElapsedMs);

      if (resolveQuickEntryTypingFrame(TODAY_QUICK_ENTRY.prompt, nextElapsedMs).isComplete) {
        window.clearInterval(intervalId);
      }
    };

    tick();
    intervalId = window.setInterval(tick, intervalMs);

    return () => window.clearInterval(intervalId);
  }, [prefersReducedMotion, showAnimatedPrompt]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (composerRef.current?.contains(target) || agentMenuRef.current?.contains(target)) return;
      setAgentMenuOpen(false);
      if (composerState !== "sending" && composerValue.trim().length === 0) {
        setComposerState("idle");
        resetNotice();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [composerState, composerValue]);

  const supportingNotice = useMemo(() => {
    if (composerNotice) return composerNotice;

    const fragments = [];
    if (selectedAgent) {
      fragments.push(`Agent: ${selectedAgent.name}`);
    } else {
      fragments.push("Choose an agent or attach a file");
    }
    if (attachedFiles.length > 0) {
      fragments.push(`${attachedFiles.length} attachment${attachedFiles.length === 1 ? "" : "s"}`);
    }
    fragments.push("Enter sends");
    return fragments.join("  ·  ");
  }, [attachedFiles.length, composerNotice, selectedAgent]);

  return (
    <section className="w-full relative">
      {isFocused && (
        <div
          className="today-composer-backdrop"
          onClick={() => {
            if (composerState !== "sending" && composerValue.trim().length === 0) {
              setComposerState("idle");
              resetNotice();
            }
          }}
        />
      )}
      <div className="relative z-10 w-full">
        <motion.div
          ref={composerRef}
          className={cn(
            "today-stitch-composer",
            composerVisual.expanded && "today-stitch-composer-expanded",
            composerVisual.animatedEdge && "today-stitch-composer-sending",
          )}
          initial={false}
          animate={{ minHeight: `${composerVisual.minHeightRem}rem` }}
          transition={{ type: "spring", stiffness: 300, damping: 30, mass: 0.6 }}
          style={{
            transformOrigin: "top center",
            borderColor: composerVisual.accent,
            backgroundImage: composerBackground,
          }}
          onPointerMove={(event) => {
            onPointerMove(event);
            if (composerState === "idle") setComposerState("hover");
          }}
          onPointerLeave={(event) => {
            onPointerLeave(event);
            if (composerState === "hover") setComposerState("idle");
          }}
          onClick={focusComposer}
        >
          <div className="today-stitch-composer-row">
            <div className="today-stitch-composer-leading">
              <motion.span
                key={iconPulseKey}
                className="flex items-center justify-center"
                aria-hidden="true"
                initial={{
                  rotate: 0,
                  scale: 1,
                  color: "rgb(100 116 139)",
                }}
                animate={{
                  rotate: 360,
                  scale: [1, 1.04, 1],
                  color: isFocused ? "var(--copper-active)" : "rgb(100 116 139)",
                }}
                transition={{
                  rotate: { duration: 0.46, ease: [0.2, 0.9, 0.25, 1] },
                  scale: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                  color: { duration: 0.2 },
                }}
            >
              <Paperclip className="h-[18px] w-[18px]" strokeWidth={2} />
            </motion.span>
          </div>
            <div className="today-stitch-composer-copy">
              {showAnimatedPrompt ? (
                <span className="today-stitch-composer-placeholder" aria-hidden="true">
                  <span>{typingFrame.text}</span>
                  {typingFrame.showCursor ? (
                    <span className="today-stitch-composer-cursor" />
                  ) : null}
                </span>
              ) : null}
              <textarea
                ref={textareaRef}
                value={composerValue}
                onChange={(event) => {
                  if (composerState !== "sending") setComposerState("focus");
                  setComposerValue(event.target.value);
                  if (composerNotice?.includes("ready for the next prompt")) {
                    resetNotice();
                  }
                }}
                onFocus={() => {
                  if (composerState !== "sending") setComposerState("focus");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendComposerPrompt();
                  }
                  if (event.key === "Escape" && composerValue.trim().length === 0) {
                    setAgentMenuOpen(false);
                    setComposerState("idle");
                    resetNotice();
                  }
                }}
                rows={1}
                aria-label="Talk to an agent"
                className="today-stitch-composer-input"
              />
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              hidden
              onChange={(event) => handleFiles(event.target.files)}
            />
            <div className="relative flex items-center gap-0.5 px-1 py-0.5">
              <ReactiveIconButton
                icon="add"
                label="Add files"
                active={attachedFiles.length > 0}
                quiet={!isFocused && attachedFiles.length === 0}
                className={!isFocused && attachedFiles.length === 0 ? "today-stitch-icon-button-quiet" : undefined}
                onClick={(event) => {
                  event.stopPropagation();
                  focusComposer();
                  setComposerNotice(DEFAULT_QUICK_ENTRY_NOTICE);
                  fileInputRef.current?.click();
                }}
              />
              <div className="relative" ref={agentMenuRef}>
                <ReactiveIconButton
                  icon="smart_toy"
                  label="Select agent"
                  active={agentMenuOpen || Boolean(selectedAgent)}
                  quiet={!isFocused && !agentMenuOpen && !selectedAgent}
                  className={!isFocused && !agentMenuOpen && !selectedAgent ? "today-stitch-icon-button-quiet" : undefined}
                  onClick={(event) => {
                    event.stopPropagation();
                    focusComposer();
                    setComposerNotice(DEFAULT_QUICK_ENTRY_NOTICE);
                    setAgentMenuOpen((open) => !open);
                  }}
                />
                <AnimatePresence>
                  {agentMenuOpen ? (
                    <motion.div
                      className="today-stitch-agent-menu"
                      initial={{ opacity: 0, y: 8, scale: 0.98, filter: "blur(8px)" }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: 4, scale: 0.985, filter: "blur(8px)" }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="mb-2 flex items-center justify-between px-1">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                          Agents
                        </span>
                        {selectedAgent ? (
                          <button
                            type="button"
                            className="text-[10px] text-slate-500 hover:text-slate-200 transition-colors"
                            onClick={() => {
                              setSelectedAgentId(null);
                              setComposerNotice("Default agent routing enabled.");
                            }}
                          >
                            Clear
                          </button>
                        ) : null}
                      </div>
                      <div className="space-y-1">
                        {agents.length === 0 ? (
                          <div className="px-3 py-2 text-[12px] text-slate-400">
                            No agents available in this workspace yet.
                          </div>
                        ) : (
                          agents.map((agent) => (
                            <button
                              key={agent.id}
                              type="button"
                              className={cn(
                                "today-stitch-agent-item",
                                selectedAgentId === agent.id && "today-stitch-agent-item-active",
                              )}
                              onClick={() => {
                                setSelectedAgentId(agent.id);
                                setAgentMenuOpen(false);
                                setComposerState("focus");
                                setComposerNotice(`${agent.name} selected.`);
                                textareaRef.current?.focus();
                              }}
                            >
                              <span className="today-stitch-agent-avatar" aria-hidden="true">
                                {agent.name.slice(0, 1).toUpperCase()}
                              </span>
                              <span className="min-w-0 flex-1 text-left">
                                <span className="block truncate text-[12px] font-medium text-slate-100">
                                  {agent.name}
                                </span>
                                <span className="block truncate text-[10px] text-slate-500">
                                  {agentLabel(agent)} - {agentStatusLabel(agent)}
                                </span>
                              </span>
                              {selectedAgentId === agent.id ? (
                                <StitchIcon name="check" className="text-[16px] text-[var(--copper-active)]" />
                              ) : null}
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
          <AnimatePresence>
            {isFocused ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: "hidden" }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={supportingNotice}
                    className="today-stitch-composer-support"
                    initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, filter: "blur(4px)" }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {supportingNotice}
                  </motion.p>
                </AnimatePresence>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

// Stagger helper — produces props for a fade-up entrance
function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.2, ease: "easeOut" as const, delay },
  };
}

function formatTodayDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function TodayStitchWorkspace({
  workspaceId,
  agents,
  noteBody,
  noteDate,
  noteSaving = false,
  onChangeNote,
  onSaveNote,
  tasks,
  focusItems,
  focusSaving = false,
  onCreateFocus,
  onToggleFocus,
  onDeleteFocus,
  updates,
}: TodayStitchWorkspaceProps) {
  const [focusDraft, setFocusDraft] = useState("");
  const sortedFocusItems = useMemo(() => sortFocusItems(focusItems), [focusItems]);

  const greeting = formatTodayGreeting(new Date()).headline;
  const dateLabel = formatTodayDate();

  return (
    <div className="bg-transparent text-slate-100 flex-1 overflow-y-auto custom-scrollbar font-[Inter,sans-serif]">
      <div className="px-8 py-7 max-w-[1360px] mx-auto w-full space-y-8">
        {/* Greeting header */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1
            className="text-[2.25rem] font-semibold leading-none tracking-[-0.045em] md:text-[2.65rem]"
            style={{ color: "var(--copper-champagne)" }}
          >
            {greeting}
          </h1>
          <p
            className="mt-1.5 text-[0.95rem] tracking-[0.02em]"
            style={{ color: "color-mix(in oklab, var(--copper-text) 38%, transparent)" }}
          >
            {dateLabel}
          </p>
        </motion.div>

        <motion.div {...fadeUp(0.06)}>
          <TalkToAgentComposer workspaceId={workspaceId} agents={agents} />
        </motion.div>

        <motion.section {...fadeUp(0.05)} className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500">Active Agents</h2>
            <span className="text-[11px] text-[var(--copper-active)] font-medium cursor-pointer">View all {tasks.length}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks.length === 0 ? (
              <div className="glass-panel p-4 rounded-2xl text-sm text-slate-400">No active agents yet.</div>
            ) : (
              tasks.map((task) => {
                const tone = TaskTone(task);
                return (
                  <motion.div key={task.id} whileHover={{ y: -1 }} whileTap={{ scale: 0.995 }}>
                    <Link
                      to={`/tasks/${task.id}`}
                      className="today-agent-capsule no-underline"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className="size-10 rounded-full flex items-center justify-center"
                          style={{ background: tone.bubble, color: tone.icon }}
                        >
                          <StitchIcon
                            name={tone.iconName}
                            className={cn(
                              "text-[20px]",
                              task.status === "in_progress" && "today-spin-soft",
                            )}
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-[13px] font-medium truncate text-slate-100">{task.title}</h3>
                          <p className="text-[11px] text-slate-500 truncate">{formatTaskSubtitle(task)}</p>
                        </div>
                      </div>
                      <span
                        className="today-agent-status"
                        style={{ background: tone.bubble, color: tone.icon }}
                      >
                        {tone.statusLabel}
                      </span>
                    </Link>
                  </motion.div>
                );
              })
            )}
          </div>
        </motion.section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <motion.div {...fadeUp(0.10)} className="lg:col-span-8 space-y-9">
            <section className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-[15px] font-medium">Daily Note</h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onSaveNote}
                    className="text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {noteSaving ? "Saving..." : "Save"}
                  </button>
                  <StitchIcon name="more_horiz" className="text-slate-500 cursor-pointer hover:text-slate-300" />
                </div>
              </div>
              <div className="glass-panel p-6 rounded-3xl min-h-[232px] border border-white/5 shadow-inner">
                <textarea
                  value={noteBody}
                  onChange={(event) => onChangeNote(event.target.value)}
                  className="w-full h-full min-h-[176px] bg-transparent border-none focus:ring-0 p-0 text-[13px] text-slate-300 leading-relaxed placeholder:text-slate-700 resize-none outline-none"
                  placeholder="Jot down quick thoughts, links, or fleeting ideas..."
                />
                <div className="mt-4 flex items-center gap-4 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1">
                    <StitchIcon name="schedule" className="text-sm" />
                    <span>{noteSaving ? "Saving..." : `Editing ${noteDate}`}</span>
                  </div>
                  <div className="flex items-center gap-1 cursor-pointer hover:text-[var(--copper-active)] transition-colors">
                    <StitchIcon name="attach_file" className="text-sm" />
                    <span>Attach asset</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-[15px] font-medium">Top Priorities</h2>
                <div className="flex items-center gap-2">
                  <input
                    value={focusDraft}
                    onChange={(event) => setFocusDraft(event.target.value)}
                    placeholder="Add priority"
                    className="today-stitch-priority-input"
                  />
                  <button
                    type="button"
                    disabled={focusSaving || focusDraft.trim().length === 0}
                    onClick={() => {
                      onCreateFocus(focusDraft.trim());
                      setFocusDraft("");
                    }}
                    className="today-stitch-priority-add"
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {sortedFocusItems.length === 0 ? (
                  <div className="glass-panel rounded-2xl px-4 py-3 text-sm text-slate-400">No priorities yet.</div>
                ) : (
                  sortedFocusItems.map((item) => (
                    <div key={item.id} className="today-priority-row flex items-center gap-4 py-2.5 px-4 rounded-2xl">
                      <button
                        type="button"
                        onClick={() => onToggleFocus(item)}
                        className="size-6 rounded-lg border-2 border-slate-700 flex items-center justify-center hover:border-[var(--copper-active)] transition-colors"
                      >
                        {item.completedAt ? (
                          <StitchIcon name="check" className="text-sm text-[var(--copper-active)]" />
                        ) : null}
                      </button>
                      <div className="flex-1 min-w-0">
                        <span className={cn("text-[13px] text-slate-300 block truncate", item.completedAt && "line-through text-slate-500")}>
                          {item.title}
                        </span>
                        <span className="text-slate-500 text-[11px]">
                          {item.taskId ? "Linked task" : "Priority"} - {relativeTime(item.updatedAt)}
                        </span>
                      </div>
                      <div className="flex gap-2 items-center">
                        <span className="px-2 py-1 rounded bg-[color:rgba(184,117,50,0.2)] text-[var(--copper-active)] uppercase font-bold tracking-wider text-[10px]">
                          {item.taskId ? "Task" : "High"}
                        </span>
                        <button type="button" onClick={() => onDeleteFocus(item)} className="text-xs text-slate-500 hover:text-slate-300">
                          Clear
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </motion.div>

          <motion.div {...fadeUp(0.15)} className="lg:col-span-4 space-y-8">
            <section className="space-y-4">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500 px-2">Recent Updates</h2>
              <div className="space-y-3">
                {updates.length === 0 ? (
                  <div className="px-2 text-sm text-slate-400">Your agent inbox is quiet.</div>
                ) : (
                  updates.map((item) => {
                    const icon = updateIcon(item.kind);
                    return (
                      <div key={item.id} className="today-context-link flex gap-4 items-start p-3 rounded-2xl">
                        <div
                          className="size-8 rounded-full shrink-0 flex items-center justify-center"
                          style={{ background: `color-mix(in oklab, ${icon.tone} 14%, transparent)`, color: icon.tone }}
                        >
                          <StitchIcon name={icon.name} className="text-lg" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-[13px] text-slate-200">{item.title}</p>
                          <p className="text-[11px] text-slate-500 italic">&ldquo;{formatUpdateSummary(item)}&rdquo;</p>
                          <p className="text-[10px] text-slate-600 font-medium">{item.occurredAt ? relativeTime(item.occurredAt) : "Today"}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            <section
              className="glass-panel p-6 rounded-3xl"
              style={{
                borderColor: "color-mix(in oklab, var(--copper-active) 10%, var(--today-shell-border))",
                borderStyle: "solid",
                background: "color-mix(in oklab, white 2%, var(--today-shell-panel))",
                boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.03)",
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <StitchIcon name="auto_awesome" className="text-[var(--copper-active)] text-sm" />
                <h3 className="text-sm font-semibold text-[var(--copper-active)] uppercase tracking-wider">Suggestions</h3>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                AI suggestions will appear here as your agents learn your workflow.
              </p>
            </section>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
