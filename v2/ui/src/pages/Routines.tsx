import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { routinesApi } from "@/api/routines";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import { queryKeys } from "@/lib/queryKeys";
import { Link } from "@/lib/router";
import { getRoutineInstanceUiState, sortRoutineInstancesForDate } from "@/lib/routine-instance-view";

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function Routines() {
  const { selectedWorkspaceId } = useWorkspace();
  const { setBreadcrumbs } = useBreadcrumbs();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const date = todayDate();

  useEffect(() => {
    setBreadcrumbs([{ label: "Routines" }]);
  }, [setBreadcrumbs]);

  const routinesQuery = useQuery({
    queryKey: queryKeys.routines.list(selectedWorkspaceId ?? "__none__"),
    queryFn: () => routinesApi.list(selectedWorkspaceId!),
    enabled: Boolean(selectedWorkspaceId),
  });

  const instancesQuery = useQuery({
    queryKey: queryKeys.routines.instances(selectedWorkspaceId ?? "__none__", date),
    queryFn: () => routinesApi.listInstances(selectedWorkspaceId!, date),
    enabled: Boolean(selectedWorkspaceId),
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.routines.list(selectedWorkspaceId ?? "__none__") });
    await queryClient.invalidateQueries({ queryKey: queryKeys.routines.instances(selectedWorkspaceId ?? "__none__", date) });
    await queryClient.invalidateQueries({ queryKey: queryKeys.today.detail(selectedWorkspaceId ?? "__none__", date) });
  };

  const createRoutine = useMutation({
    mutationFn: () =>
      routinesApi.create(selectedWorkspaceId!, {
        name: name.trim(),
        description: description.trim() || null,
        recurrence: { frequency: "daily", interval: 1 },
        enabled: true,
      }),
    onSuccess: async () => {
      setName("");
      setDescription("");
      await refresh();
    },
  });

  const updateRoutine = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      routinesApi.update(id, { enabled }),
    onSuccess: refresh,
  });

  const updateInstance = useMutation({
    mutationFn: (id: string) =>
      routinesApi.updateInstance(id, { status: "done", completedAt: new Date().toISOString() }),
    onSuccess: refresh,
  });

  if (!selectedWorkspaceId) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
        Select a workspace to manage routines.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Routines</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Lightweight recurring work that keeps the workspace moving without turning into backlog noise.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-base font-semibold text-foreground">Create routine</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Daily review"
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none"
          />
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Check priorities and inbox"
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none"
          />
          <Button disabled={createRoutine.isPending || name.trim().length === 0} onClick={() => createRoutine.mutate()}>
            {createRoutine.isPending ? "Creating..." : "Create routine"}
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-base font-semibold text-foreground">All routines</h2>
        <div className="mt-4 space-y-2">
          {(routinesQuery.data ?? []).map((routine) => (
            <div key={routine.id} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">{routine.name}</p>
                {routine.description && (
                  <p className="mt-1 text-xs text-muted-foreground">{routine.description}</p>
                )}
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateRoutine.mutate({ id: routine.id, enabled: !routine.enabled })}
              >
                {routine.enabled ? "Disable" : "Enable"}
              </Button>
            </div>
          ))}
          {routinesQuery.data && routinesQuery.data.length === 0 && (
            <p className="text-sm text-muted-foreground">No routines yet.</p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-base font-semibold text-foreground">Due today</h2>
        <div className="mt-4 space-y-2">
          {sortRoutineInstancesForDate(instancesQuery.data ?? []).map((instance) => {
            const ui = getRoutineInstanceUiState(instance.status);
            return (
              <div key={instance.id} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">{instance.routine?.name ?? "Routine"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{ui.label}</p>
                </div>
                {instance.taskId && (
                  <Button asChild size="sm" variant="ghost">
                    <Link to={`/tasks/${instance.taskId}`}>Open task</Link>
                  </Button>
                )}
                {instance.status !== "done" && (
                  <Button size="sm" variant="outline" onClick={() => updateInstance.mutate(instance.id)}>
                    Mark done
                  </Button>
                )}
              </div>
            );
          })}
          {instancesQuery.data && instancesQuery.data.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing due today.</p>
          )}
        </div>
      </section>
    </div>
  );
}
