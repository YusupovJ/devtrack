import { PickType } from "@nestjs/swagger";
import { User } from "../entities/user.entity.js";

export class UserResponseDto extends PickType(User, ["id", "fullName", "email", "createdAt", "updatedAt"] as const) {}
