import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Target } from "lucide-react";
import { areasApi } from "../api/areas";
import { useCompany } from "../context/CompanyContext";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { EmptyState } from "../components/EmptyState";
import { PageSkeleton } from "../components/PageSkeleton";
import { queryKeys } from "../lib/queryKeys";

export function Areas() {
  const { selectedCompanyId } = useCompany();
  const { setBreadcrumbs } = useBreadcrumbs();

  useEffect(() => {
    setBreadcrumbs([{ label: "Areas" }]);
  }, [setBreadcrumbs]);

  const { data: areas, isLoading, error } = useQuery({
    queryKey: queryKeys.areas.list(selectedCompanyId!),
    queryFn: () => areasApi.list(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });

  if (!selectedCompanyId) {
    return <EmptyState icon={Target} message="Select a workspace to view areas." />;
  }

  if (isLoading) {
    return <PageSkeleton variant="list" />;
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {!areas?.length && <EmptyState icon={Target} message="No areas yet." />}
      {!!areas?.length && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {areas.map((area) => (
            <div key={area.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: area.color ?? "currentColor" }}
                />
                <h2 className="font-medium">{area.name}</h2>
              </div>
              {area.description && (
                <p className="mt-2 text-sm text-muted-foreground">{area.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
