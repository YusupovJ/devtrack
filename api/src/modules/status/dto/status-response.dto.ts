import { PickType } from "@nestjs/swagger";
import { Status } from "../entities/status.entity.js";

export class StatusResponseDto extends PickType(Status, [
  "id",
  "name",
  "isDone",
  "projectId",
  "createdAt",
  "updatedAt",
] as const) {}
