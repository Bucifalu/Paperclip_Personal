import { z } from "zod";
import { GATE_TYPES } from "../constants.js";

export const createGateSchema = z.object({
  type: z.enum(GATE_TYPES),
  requestedByAgentId: z.string().uuid().optional().nullable(),
  payload: z.record(z.unknown()),
});

export type CreateGate = z.infer<typeof createGateSchema>;

export const resolveGateSchema = z.object({
  decisionNote: z.string().optional().nullable(),
  decidedByUserId: z.string().optional().default("board"),
});

export type ResolveGate = z.infer<typeof resolveGateSchema>;
