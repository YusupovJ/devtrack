import { PickType } from "@nestjs/swagger";
import { Comment } from "../entities/comment.entity.js";

export class CommentResponseDto extends PickType(Comment, [
  "id",
  "body",
  "taskId",
  "memberId",
  "createdAt",
  "updatedAt",
] as const) {}
