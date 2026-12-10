import { PickType } from "@nestjs/swagger";
import { Member } from "../entities/member.entity.js";

export class MemberResponseDto extends PickType(Member, [
  "id",
  "role",
  "workspaceId",
  "userId",
  "createdAt",
  "updatedAt",
] as const) {}
