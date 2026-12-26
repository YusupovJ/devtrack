import { PickType } from "@nestjs/swagger";
import { Task } from "../entities/task.entity.js";

export class TaskResponseDto extends PickType(Task, [
  "id",
  "title",
  "description",
  "priority",
  "deadline",
  "assignedId",
  "assignedById",
  "statusId",
  "position",
  "projectId",
  "parentTaskId",
  "createdAt",
  "updatedAt",
] as const) {}
