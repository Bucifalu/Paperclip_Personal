import type { GateStatus, GateType } from "../constants.js";

export interface Gate {
  id: string;
  workspaceId: string;
  type: GateType;
  requestedByAgentId: string | null;
  requestedByUserId: string | null;
  status: GateStatus;
  payload: Record<string, unknown>;
  decisionNote: string | null;
  decidedByUserId: string | null;
  decidedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
