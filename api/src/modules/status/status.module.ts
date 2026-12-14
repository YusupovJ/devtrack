import { Module } from "@nestjs/common";
import { StatusService } from "./status.service.js";
import { StatusController } from "./status.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Status } from "./entities/status.entity.js";
import { MemberModule } from "../member/member.module.js";

@Module({
  imports: [TypeOrmModule.forFeature([Status]), MemberModule],
  controllers: [StatusController],
  providers: [StatusService],
})
export class StatusModule {}
