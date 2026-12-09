import { Module } from "@nestjs/common";
import { WorkspaceService } from "./workspace.service.js";
import { WorkspaceController } from "./workspace.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Workspace } from "./entities/workspace.entity.js";
import { User } from "../user/entities/user.entity.js";
import { Member } from "../member/entities/member.entity.js";
import { JWTService } from "../../common/services/jwt.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([Workspace, User, Member])],
  controllers: [WorkspaceController],
  providers: [WorkspaceService],
})
export class WorkspaceModule {}
