import { useEffect, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { gatesApi } from "../api/gates";
import { useWorkspace } from "../context/WorkspaceContext";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { queryKeys } from "../lib/queryKeys";
import { EmptyState } from "../components/EmptyState";
import { PageSkeleton } from "../components/PageSkeleton";

export function Gates() {
  const { selectedWorkspaceId } = useWorkspace();
  const { setBreadcrumbs } = useBreadcrumbs();
  const queryClient = useQueryClient();

  useEffect(() => {
    setBreadcrumbs([{ label: "Gates" }]);
  }, [setBreadcrumbs]);

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.gates.list(selectedWorkspaceId!),
    queryFn: () => gatesApi.list(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => gatesApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.gates.list(selectedWorkspaceId!) });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => gatesApi.reject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.gates.list(selectedWorkspaceId!) });
    },
  });

  const pending = useMemo(() => (data ?? []).filter((gate) => gate.status === "pending"), [data]);
  const resolved = useMemo(() => (data ?? []).filter((gate) => gate.status !== "pending"), [data]);

  if (!selectedWorkspaceId) {
    return <EmptyState icon={ShieldCheck} message="Select a workspace to review gates." />;
  }

  if (isLoading) {
    return <PageSkeleton variant="approvals" />;
  }

  return (
    <div className="space-y-6">
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Pending</h2>
        {!pending.length && <EmptyState icon={ShieldCheck} message="No pending gates." />}
        {!!pending.length && (
          <div className="grid gap-3">
            {pending.map((gate) => (
              <div key={gate.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{gate.type}</p>
                    <p className="text-xs text-muted-foreground">{gate.id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded border border-green-600/40 bg-green-600/10 px-2 py-1 text-xs text-green-600"
                      onClick={() => approveMutation.mutate(gate.id)}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="rounded border border-red-600/40 bg-red-600/10 px-2 py-1 text-xs text-red-600"
                      onClick={() => rejectMutation.mutate(gate.id)}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">History</h2>
        {!resolved.length && <EmptyState icon={ShieldCheck} message="No historical gates yet." />}
        {!!resolved.length && (
          <div className="grid gap-3">
            {resolved.map((gate) => (
              <div key={gate.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">{gate.type}</p>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{gate.status}</p>
                </div>
                {gate.decisionNote && (
                  <p className="mt-2 text-sm text-muted-foreground">{gate.decisionNote}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
