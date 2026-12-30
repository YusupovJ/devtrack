import { PickType } from "@nestjs/swagger";
import { User } from "../../user/entities/user.entity.js";

export class MeResponseDto extends PickType(User, [
  "id",
  "fullName",
  "email",
  "isVerified",
  "createdAt",
  "updatedAt",
] as const) {}
