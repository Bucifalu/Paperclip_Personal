import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "@paperclipai/db";
import { approvals } from "@paperclipai/db";
import { notFound, unprocessable } from "../errors.js";

type ApprovalRecord = typeof approvals.$inferSelect;
type ResolutionResult = { gate: GateRecord; applied: boolean };
type GateRecord = Omit<ApprovalRecord, "companyId"> & { workspaceId: string };

function toGateRecord(approval: ApprovalRecord): GateRecord {
  const { companyId, ...rest } = approval;
  return {
    ...rest,
    workspaceId: companyId,
  };
}

export function gateService(db: Db) {
  const canResolveStatuses = new Set(["pending"]);
  const resolvableStatuses = Array.from(canResolveStatuses);

  async function getExistingApproval(id: string) {
    const existing = await db
      .select()
      .from(approvals)
      .where(eq(approvals.id, id))
      .then((rows) => rows[0] ?? null);
    if (!existing) throw notFound("Gate not found");
    return existing;
  }

  async function resolveGate(
    id: string,
    targetStatus: "approved" | "rejected",
    decidedByUserId: string,
    decisionNote: string | null | undefined,
  ): Promise<ResolutionResult> {
    const existing = await getExistingApproval(id);
    if (!canResolveStatuses.has(existing.status)) {
      if (existing.status === targetStatus) {
        return { gate: toGateRecord(existing), applied: false };
      }
      throw unprocessable(
        `Only pending gates can be ${targetStatus === "approved" ? "approved" : "rejected"}`,
      );
    }

    const now = new Date();
    const updated = await db
      .update(approvals)
      .set({
        status: targetStatus,
        decidedByUserId,
        decisionNote: decisionNote ?? null,
        decidedAt: now,
        updatedAt: now,
      })
      .where(and(eq(approvals.id, id), inArray(approvals.status, resolvableStatuses)))
      .returning()
      .then((rows) => rows[0] ?? null);

    if (updated) {
      return { gate: toGateRecord(updated), applied: true };
    }

    const latest = await getExistingApproval(id);
    if (latest.status === targetStatus) {
      return { gate: toGateRecord(latest), applied: false };
    }

    throw unprocessable(
      `Only pending gates can be ${targetStatus === "approved" ? "approved" : "rejected"}`,
    );
  }

  return {
    list: async (workspaceId: string, status?: string) => {
      const conditions = [eq(approvals.companyId, workspaceId)];
      if (status) conditions.push(eq(approvals.status, status));
      const rows = await db.select().from(approvals).where(and(...conditions));
      return rows.map(toGateRecord);
    },

    getById: async (id: string) => {
      const row = await db
        .select()
        .from(approvals)
        .where(eq(approvals.id, id))
        .then((rows) => rows[0] ?? null);
      return row ? toGateRecord(row) : null;
    },

    create: (workspaceId: string, data: Omit<typeof approvals.$inferInsert, "companyId">) =>
      db
        .insert(approvals)
        .values({ ...data, companyId: workspaceId })
        .returning()
        .then((rows) => toGateRecord(rows[0]!)),

    approve: async (id: string, decidedByUserId: string, decisionNote?: string | null) =>
      resolveGate(id, "approved", decidedByUserId, decisionNote),

    reject: async (id: string, decidedByUserId: string, decisionNote?: string | null) =>
      resolveGate(id, "rejected", decidedByUserId, decisionNote),
  };
}
