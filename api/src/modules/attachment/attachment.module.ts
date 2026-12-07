import { Module } from "@nestjs/common";
import { AttachmentService } from "./attachment.service.js";
import { AttachmentController } from "./attachment.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Attachment } from "./entities/attachment.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Attachment])],
  controllers: [AttachmentController],
  providers: [AttachmentService],
})
export class AttachmentModule {}
