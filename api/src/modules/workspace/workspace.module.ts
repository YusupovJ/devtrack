import { Module } from "@nestjs/common";
import { WorkspaceService } from "./workspace.service.js";
import { WorkspaceController } from "./workspace.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Workspace } from "./entities/workspace.entity.js";
import { MemberModule } from "../member/member.module.js";

@Module({
  imports: [TypeOrmModule.forFeature([Workspace]), MemberModule],
  controllers: [WorkspaceController],
  providers: [WorkspaceService],
})
export class WorkspaceModule {}
