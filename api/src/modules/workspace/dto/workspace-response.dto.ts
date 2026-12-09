import { PickType } from "@nestjs/swagger";
import { Workspace } from "../entities/workspace.entity.js";

export class WorkspaceResponseDto extends PickType(Workspace, [
  "id",
  "name",
  "slug",
  "ownerId",
  "createdAt",
  "updatedAt",
] as const) {}
