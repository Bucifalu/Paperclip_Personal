export type AreaStatus = "active" | "archived";

export interface Area {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  color: string | null;
  status: AreaStatus;
  createdAt: Date;
  updatedAt: Date;
}
