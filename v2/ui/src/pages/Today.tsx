import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TodayFocusItem } from "@paperclipai/shared";
import { agentsApi } from "@/api/agents";
import { todayApi } from "@/api/today";
import { TodayStitchWorkspace } from "@/components/today/TodayStitchWorkspace";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import { ensureDailyNoteStructure } from "@/lib/daily-note-markdown";
import { queryKeys } from "@/lib/queryKeys";

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function Today() {
  const { selectedWorkspaceId } = useWorkspace();
  const { setBreadcrumbs } = useBreadcrumbs();
  const queryClient = useQueryClient();
  const date = todayDate();
  const [noteBody, setNoteBody] = useState(ensureDailyNoteStructure(""));

  useEffect(() => {
    setBreadcrumbs([{ label: "Today" }]);
  }, [setBreadcrumbs]);

  const todayQuery = useQuery({
    queryKey: queryKeys.today.detail(selectedWorkspaceId ?? "__none__", date),
    queryFn: () => todayApi.get(selectedWorkspaceId!, date),
    enabled: Boolean(selectedWorkspaceId),
  });

  const agentsQuery = useQuery({
    queryKey: queryKeys.agents.list(selectedWorkspaceId ?? "__none__"),
    queryFn: () => agentsApi.list(selectedWorkspaceId!),
    enabled: Boolean(selectedWorkspaceId),
  });

  useEffect(() => {
    if (todayQuery.data) {
      setNoteBody(todayQuery.data.note?.body ?? ensureDailyNoteStructure(""));
    }
  }, [todayQuery.data]);

  const invalidateToday = async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.today.detail(selectedWorkspaceId ?? "__none__", date),
    });
  };

  const saveNote = useMutation({
    mutationFn: (body: string) => todayApi.upsertNote(selectedWorkspaceId!, { date, body }),
    onSuccess: invalidateToday,
  });

  const createFocusItem = useMutation({
    mutationFn: (title: string) =>
      todayApi.createFocusItem(selectedWorkspaceId!, {
        date,
        title,
        position: todayQuery.data?.focusItems.length ?? 0,
      }),
    onSuccess: invalidateToday,
  });

  const updateFocusItem = useMutation({
    mutationFn: ({ item, completedAt }: { item: TodayFocusItem; completedAt: string | null }) =>
      todayApi.updateFocusItem(item.id, { completedAt }),
    onSuccess: invalidateToday,
  });

  const deleteFocusItem = useMutation({
    mutationFn: (item: TodayFocusItem) => todayApi.deleteFocusItem(item.id),
    onSuccess: invalidateToday,
  });

  if (!selectedWorkspaceId) {
    return (
      <div className="copper-glass-card text-sm" style={{ color: "var(--copper-text, var(--muted-foreground))" }}>
        Select a workspace to open Today.
      </div>
    );
  }

  if (todayQuery.isLoading) {
    return <div className="text-sm text-muted-foreground">Loading Today...</div>;
  }

  if (todayQuery.error || !todayQuery.data) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-destructive">
        {todayQuery.error instanceof Error ? todayQuery.error.message : "Failed to load Today"}
      </div>
    );
  }

  const today = todayQuery.data;

  return (
    <TodayStitchWorkspace
      workspaceId={selectedWorkspaceId}
      agents={agentsQuery.data ?? []}
      noteBody={noteBody}
      noteDate={today.date}
      noteSaving={saveNote.isPending}
      onChangeNote={setNoteBody}
      onSaveNote={() => saveNote.mutate(noteBody)}
      tasks={today.tasks}
      focusItems={today.focusItems}
      focusSaving={createFocusItem.isPending}
      onCreateFocus={(title) => createFocusItem.mutate(title)}
      onToggleFocus={(item) =>
        updateFocusItem.mutate({
          item,
          completedAt: item.completedAt ? null : new Date().toISOString(),
        })
      }
      onDeleteFocus={(item) => deleteFocusItem.mutate(item)}
      updates={today.agentInbox}
    />
  );
}
