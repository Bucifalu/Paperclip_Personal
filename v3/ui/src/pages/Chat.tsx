import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { LeaderThread } from "@/components/LeaderThread";
import { SpecialistThread } from "@/components/SpecialistThread";
import { projectsApi } from "@/api/projects";
import { useCompany } from "@/context/CompanyContext";
import { queryKeys } from "@/lib/queryKeys";

export function Chat() {
  const { selectedCompanyId } = useCompany();
  const projectsQuery = useQuery({
    queryKey: queryKeys.projects.list(selectedCompanyId!),
    queryFn: () => projectsApi.list(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });
  const activeProjectId = useMemo(
    () =>
      (projectsQuery.data ?? []).find((project) => !["completed", "cancelled"].includes(project.status))?.id,
    [projectsQuery.data],
  );

  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-2">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Chat</p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Leader workspace</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          This is the judgment surface for V3. Ask the Leader to triage work, answer directly,
          or make a bounded decision before any deeper execution path is used.
        </p>
      </div>

      <div className="space-y-6">
        <LeaderThread />
        {selectedCompanyId ? (
          <SpecialistThread companyId={selectedCompanyId} activeProjectId={activeProjectId} />
        ) : null}
      </div>
    </div>
  );
}
