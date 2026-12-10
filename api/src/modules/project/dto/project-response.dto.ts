import { PickType } from "@nestjs/swagger";
import { Project } from "../entities/project.entity.js";

export class ProjectResponseDto extends PickType(Project, [
  "id",
  "name",
  "workspaceId",
  "createdAt",
  "updatedAt",
] as const) {}
