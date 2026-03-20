export interface TodayQuickEntryModel {
  prompt: string;
  primaryAction: "new-task";
  utilityActions: ["create-task", "open-chat"];
}

export interface TodayShellChrome {
  variant: "default" | "stitch";
  showSidebarArea: boolean;
  showCompanyRail: boolean;
  showBreadcrumbBar: boolean;
  useCanvasShell: boolean;
}

export const TODAY_QUICK_ENTRY: TodayQuickEntryModel = {
  prompt: "Talk to an agent...",
  primaryAction: "new-task",
  utilityActions: ["create-task", "open-chat"],
};

export const HIDDEN_TODAY_SURFACES = ["voice", "upload"] as const;

export function isTodayShellRoute(pathname: string) {
  return /(^|\/)(today|tasks)\/?$/.test(pathname) || /\/inbox(\/|$)/.test(pathname);
}

export function resolveTodayShellChrome(pathname: string): TodayShellChrome {
  if (isTodayShellRoute(pathname)) {
    return {
      variant: "default",
      showSidebarArea: true,
      showCompanyRail: false,
      showBreadcrumbBar: true,
      useCanvasShell: true,
    };
  }

  return {
    variant: "default",
    showSidebarArea: true,
    showCompanyRail: true,
    showBreadcrumbBar: true,
    useCanvasShell: false,
  };
}
