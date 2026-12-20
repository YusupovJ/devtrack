import { Module } from "@nestjs/common";
import { TaskService } from "./task.service.js";
import { TaskController } from "./task.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Task } from "./entities/task.entity.js";
import { TaskDependency } from "./entities/task-dependency.entity.js";
import { Project } from "../project/entities/project.entity.js";
import { Status } from "../status/entities/status.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Task, TaskDependency, Project, Status])],
  controllers: [TaskController],
  providers: [TaskService],
})
export class TaskModule {}
