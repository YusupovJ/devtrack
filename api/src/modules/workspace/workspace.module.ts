import { Module } from "@nestjs/common";
import { WorkspaceService } from "./workspace.service.js";
import { WorkspaceController } from "./workspace.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Workspace } from "./entities/workspace.entity.js";
import { Member } from "../member/entities/member.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Workspace, Member])],
  controllers: [WorkspaceController],
  providers: [WorkspaceService],
})
export class WorkspaceModule {}
