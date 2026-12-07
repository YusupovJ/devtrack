import { Module } from "@nestjs/common";
import { StatusService } from "./status.service.js";
import { StatusController } from "./status.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Status } from "./entities/status.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Status])],
  controllers: [StatusController],
  providers: [StatusService],
})
export class StatusModule {}
