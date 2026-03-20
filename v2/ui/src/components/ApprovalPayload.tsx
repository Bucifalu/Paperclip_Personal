import { Lightbulb, ShieldCheck, UserPlus } from "lucide-react";

export const typeLabel: Record<string, string> = {
  hire_agent: "Hire Agent",
  approve_ceo_strategy: "Strategy Approval",
};

export const typeIcon: Record<string, typeof UserPlus> = {
  hire_agent: UserPlus,
  approve_ceo_strategy: Lightbulb,
};

export const defaultTypeIcon = ShieldCheck;

function PayloadField({ label, value }: { label: string; value: unknown }) {
  if (!value) return null;
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 shrink-0 text-xs text-muted-foreground sm:w-24">{label}</span>
      <span>{String(value)}</span>
    </div>
  );
}

export function HireAgentPayload({ payload }: { payload: Record<string, unknown> }) {
  return (
    <div className="mt-3 space-y-1.5 text-sm">
      <div className="flex items-center gap-2">
        <span className="w-20 shrink-0 text-xs text-muted-foreground sm:w-24">Name</span>
        <span className="font-medium">{String(payload.name ?? "-")}</span>
      </div>
      <PayloadField label="Role" value={payload.role} />
      <PayloadField label="Title" value={payload.title} />
      <PayloadField label="Icon" value={payload.icon} />
      {!!payload.capabilities && (
        <div className="flex items-start gap-2">
          <span className="w-20 shrink-0 pt-0.5 text-xs text-muted-foreground sm:w-24">
            Capabilities
          </span>
          <span className="text-muted-foreground">{String(payload.capabilities)}</span>
        </div>
      )}
      {!!payload.adapterType && (
        <div className="flex items-center gap-2">
          <span className="w-20 shrink-0 text-xs text-muted-foreground sm:w-24">Adapter</span>
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            {String(payload.adapterType)}
          </span>
        </div>
      )}
    </div>
  );
}

export function StrategyPayload({ payload }: { payload: Record<string, unknown> }) {
  const plan = payload.plan ?? payload.description ?? payload.strategy ?? payload.text;
  return (
    <div className="mt-3 space-y-1.5 text-sm">
      <PayloadField label="Title" value={payload.title} />
      {!!plan ? (
        <div className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-md bg-muted/40 px-3 py-2 font-mono text-xs text-muted-foreground">
          {String(plan)}
        </div>
      ) : (
        <pre className="mt-2 max-h-48 overflow-x-auto rounded-md bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          {JSON.stringify(payload, null, 2)}
        </pre>
      )}
    </div>
  );
}

export function ApprovalPayloadRenderer({
  type,
  payload,
}: {
  type: string;
  payload: Record<string, unknown>;
}) {
  if (type === "hire_agent") return <HireAgentPayload payload={payload} />;
  return <StrategyPayload payload={payload} />;
}
