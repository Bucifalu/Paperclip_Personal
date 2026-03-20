/**
 * Today motion system — resolves event states to motion profiles.
 *
 * Rules from the Copper Command Deck design:
 * - baseline discreet, event moments cinematic
 * - prefers-reduced-motion collapses everything to static
 * - only listening, uploading, and completion reach peak
 * - idle surfaces never get peak treatment
 */

export const MOTION_LEVELS = ["none", "subtle", "peak"] as const;
export type MotionLevel = (typeof MOTION_LEVELS)[number];

export const EVENT_STATES = [
  "idle",
  "listening",
  "thinking",
  "uploading",
  "running",
  "complete",
] as const;
export type EventState = (typeof EVENT_STATES)[number];

export interface MotionProfile {
  level: MotionLevel;
  className: string;
}

const STATIC_PROFILE: MotionProfile = { level: "none", className: "" };
const SUBTLE_PROFILE: MotionProfile = { level: "subtle", className: "" };

const STATE_PROFILES: Record<EventState, MotionProfile> = {
  idle: { level: "subtle", className: "" },
  listening: { level: "peak", className: "copper-shimmer" },
  thinking: { level: "subtle", className: "" },
  uploading: { level: "peak", className: "copper-shimmer" },
  running: { level: "subtle", className: "" },
  complete: { level: "peak", className: "copper-shimmer" },
};

const CINEMATIC_SURFACES = new Set(["hero-composer", "today-tasks", "running-now"]);
const SUBTLE_ONLY_SURFACES = new Set(["agent-presence", "context-strip"]);

/**
 * Resolve the motion profile for a given event state.
 * When `prefersReducedMotion` is true, all states collapse to static.
 */
export function resolveMotionProfile(
  state: EventState,
  prefersReducedMotion: boolean,
): MotionProfile {
  if (prefersReducedMotion) return STATIC_PROFILE;
  return STATE_PROFILES[state];
}

/**
 * Resolve motion for a concrete Today surface.
 * Only hero and explicit live cards can request peak motion.
 */
export function resolveLiveEventProfile(
  surface: string,
  state: EventState,
  prefersReducedMotion: boolean,
): MotionProfile {
  const base = resolveMotionProfile(state, prefersReducedMotion);
  if (prefersReducedMotion) return base;

  if (SUBTLE_ONLY_SURFACES.has(surface)) {
    return SUBTLE_PROFILE;
  }

  if (!CINEMATIC_SURFACES.has(surface) && base.level === "peak") {
    return SUBTLE_PROFILE;
  }

  return base;
}
