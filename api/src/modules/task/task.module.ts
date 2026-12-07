import { Module } from "@nestjs/common";
import { TaskService } from "./task.service.js";
import { TaskController } from "./task.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Task } from "./entities/task.entity.js";
import { TaskDependency } from "./entities/task-dependency.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Task, TaskDependency])],
  controllers: [TaskController],
  providers: [TaskService],
})
export class TaskModule {}
