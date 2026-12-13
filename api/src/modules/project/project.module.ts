import { Module } from "@nestjs/common";
import { ProjectService } from "./project.service.js";
import { ProjectController } from "./project.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Project } from "./entities/project.entity.js";
import { MemberModule } from "../member/member.module.js";

@Module({
  imports: [TypeOrmModule.forFeature([Project]), MemberModule],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export class ProjectModule {}
