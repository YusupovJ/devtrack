import { Module } from "@nestjs/common";
import { TagService } from "./tag.service.js";
import { TagController } from "./tag.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Tag } from "./entities/tag.entity.js";
import { TagTask } from "./entities/tag-task.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Tag, TagTask])],
  controllers: [TagController],
  providers: [TagService],
})
export class TagModule {}
