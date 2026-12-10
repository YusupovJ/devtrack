import { PickType } from "@nestjs/swagger";
import { Tag } from "../entities/tag.entity.js";

export class TagResponseDto extends PickType(Tag, ["id", "name", "projectId", "createdAt", "updatedAt"] as const) {}
