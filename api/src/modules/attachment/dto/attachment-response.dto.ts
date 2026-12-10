import { PickType } from "@nestjs/swagger";
import { Attachment } from "../entities/attachment.entity.js";

export class AttachmentResponseDto extends PickType(Attachment, [
  "id",
  "fileName",
  "fileUrl",
  "size",
  "taskId",
  "memberId",
  "createdAt",
] as const) {}
