import { PickType } from "@nestjs/swagger";
import { Status } from "../entities/status.entity.js";

export class StatusResponseDto extends PickType(Status, ["id", "name", "projectId", "createdAt", "updatedAt"] as const) {}
