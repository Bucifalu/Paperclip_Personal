export type WorkspaceChromeSurface = "nav" | "rail";
export type WorkspaceChromeState = "idle" | "hover" | "selected" | "live";

export interface WorkspaceChromeProfile {
  edgeColor: string;
  background: string;
  textColor: string;
  innerRim: boolean;
  usesFlatFill: boolean;
  liveDotColor: string;
  labelEmphasis: number;
}

export function resolveWorkspaceChromeState(
  surface: WorkspaceChromeSurface,
  state: WorkspaceChromeState,
): WorkspaceChromeProfile {
  const sharedEdge =
    state === "selected"
      ? "var(--copper-border-focus)"
      : state === "hover"
        ? "var(--copper-border-hover)"
        : "var(--copper-border-idle)";

  const background =
    state === "selected"
      ? "color-mix(in oklab, var(--copper-smoked) 14%, transparent)"
      : state === "hover"
        ? "color-mix(in oklab, var(--copper-smoked) 8%, transparent)"
        : "transparent";

  return {
    edgeColor: sharedEdge,
    background: surface === "rail" && state === "selected"
      ? "color-mix(in oklab, var(--copper-smoked) 18%, transparent)"
      : background,
    textColor: state === "selected" ? "var(--copper-text)" : "color-mix(in oklab, var(--copper-text) 76%, transparent)",
    innerRim: state === "selected",
    usesFlatFill: false,
    liveDotColor: "var(--copper-active)",
    labelEmphasis: state === "live" ? 0.74 : state === "selected" ? 0.96 : 0.82,
  };
}
