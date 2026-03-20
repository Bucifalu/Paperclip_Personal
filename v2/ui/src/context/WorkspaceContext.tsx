import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Workspace } from "@paperclipai/shared";
import { workspacesApi } from "../api/workspaces";
import { ApiError } from "../api/client";
import { queryKeys } from "../lib/queryKeys";

export type WorkspaceSelectionSource = "manual" | "route_sync" | "bootstrap";
export type WorkspaceSelectionOptions = { source?: WorkspaceSelectionSource };

export interface WorkspaceContextValue {
  workspaces: Workspace[];
  selectedWorkspaceId: string | null;
  selectedWorkspace: Workspace | null;
  selectionSource: WorkspaceSelectionSource;
  loading: boolean;
  error: Error | null;
  setSelectedWorkspaceId: (workspaceId: string, options?: WorkspaceSelectionOptions) => void;
  reloadWorkspaces: () => Promise<void>;
  createWorkspace: (data: {
    name: string;
    description?: string | null;
    budgetMonthlyCents?: number;
  }) => Promise<Workspace>;
  companies: Workspace[];
  selectedCompanyId: string | null;
  selectedCompany: Workspace | null;
  setSelectedCompanyId: (workspaceId: string, options?: WorkspaceSelectionOptions) => void;
  reloadCompanies: () => Promise<void>;
  createCompany: (data: {
    name: string;
    description?: string | null;
    budgetMonthlyCents?: number;
  }) => Promise<Workspace>;
}

const PRIMARY_STORAGE_KEY = "paperclip.selectedWorkspaceId";
const LEGACY_STORAGE_KEY = "paperclip.selectedCompanyId";

function loadStoredWorkspaceId(): string | null {
  return localStorage.getItem(PRIMARY_STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
}

function persistWorkspaceId(workspaceId: string) {
  localStorage.setItem(PRIMARY_STORAGE_KEY, workspaceId);
  localStorage.setItem(LEGACY_STORAGE_KEY, workspaceId);
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [selectionSource, setSelectionSource] = useState<WorkspaceSelectionSource>("bootstrap");
  const [selectedWorkspaceId, setSelectedWorkspaceIdState] = useState<string | null>(() => loadStoredWorkspaceId());

  const { data: workspaces = [], isLoading, error } = useQuery({
    queryKey: queryKeys.workspaces.all,
    queryFn: async () => {
      try {
        return await workspacesApi.list();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return [];
        }
        throw err;
      }
    },
    retry: false,
  });

  const sidebarWorkspaces = useMemo(
    () => workspaces.filter((workspace) => workspace.status !== "archived"),
    [workspaces],
  );

  useEffect(() => {
    if (workspaces.length === 0) return;

    const selectableWorkspaces = sidebarWorkspaces.length > 0 ? sidebarWorkspaces : workspaces;
    const stored = loadStoredWorkspaceId();
    if (stored && selectableWorkspaces.some((workspace) => workspace.id === stored)) return;
    if (selectedWorkspaceId && selectableWorkspaces.some((workspace) => workspace.id === selectedWorkspaceId)) return;

    const next = selectableWorkspaces[0]!.id;
    setSelectedWorkspaceIdState(next);
    setSelectionSource("bootstrap");
    persistWorkspaceId(next);
  }, [workspaces, selectedWorkspaceId, sidebarWorkspaces]);

  const setSelectedWorkspaceId = useCallback((workspaceId: string, options?: WorkspaceSelectionOptions) => {
    setSelectedWorkspaceIdState(workspaceId);
    setSelectionSource(options?.source ?? "manual");
    persistWorkspaceId(workspaceId);
  }, []);

  const reloadWorkspaces = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.all });
  }, [queryClient]);

  const createMutation = useMutation({
    mutationFn: (data: { name: string; description?: string | null; budgetMonthlyCents?: number }) =>
      workspacesApi.create(data),
    onSuccess: (workspace) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.all });
      setSelectedWorkspaceId(workspace.id);
    },
  });

  const createWorkspace = useCallback(
    async (data: { name: string; description?: string | null; budgetMonthlyCents?: number }) => {
      return createMutation.mutateAsync(data);
    },
    [createMutation],
  );

  const selectedWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ?? null,
    [workspaces, selectedWorkspaceId],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      workspaces,
      selectedWorkspaceId,
      selectedWorkspace,
      selectionSource,
      loading: isLoading,
      error: error as Error | null,
      setSelectedWorkspaceId,
      reloadWorkspaces,
      createWorkspace,
      companies: workspaces,
      selectedCompanyId: selectedWorkspaceId,
      selectedCompany: selectedWorkspace,
      setSelectedCompanyId: setSelectedWorkspaceId,
      reloadCompanies: reloadWorkspaces,
      createCompany: createWorkspace,
    }),
    [
      workspaces,
      selectedWorkspaceId,
      selectedWorkspace,
      selectionSource,
      isLoading,
      error,
      setSelectedWorkspaceId,
      reloadWorkspaces,
      createWorkspace,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
