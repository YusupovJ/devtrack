import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
import { TaskService } from "./task.service.js";
import { CreateTaskDto } from "./dto/create-task.dto.js";
import { UpdateTaskDto } from "./dto/update-task.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Task } from "./entities/task.entity.js";

@Controller("task")
@ApiTags("Tasks")
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @ApiOperation({ summary: "Create task" })
  @ApiCreatedResponse({ description: "Returns created task", type: Task })
  @Post()
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.taskService.create(createTaskDto);
  }

  @ApiOperation({ summary: "Find all tasks" })
  @ApiOkResponse({ description: "Returns list of tasks", type: [Task] })
  @Get()
  findAll() {
    return this.taskService.findAll();
  }

  @ApiOperation({ summary: "Find task by id" })
  @ApiOkResponse({ description: "Returns found task", type: Task })
  @ApiNotFoundResponse({ description: "Task not found" })
  @ApiParam({ name: "id", description: "ID of the task" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.taskService.findOne(+id);
  }

  @ApiOperation({ summary: "Update task by id" })
  @ApiOkResponse({ description: "Returns updated task", type: Task })
  @ApiNotFoundResponse({ description: "Task not found" })
  @ApiParam({ name: "id", description: "ID of the task" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.taskService.update(+id, updateTaskDto);
  }

  @ApiOperation({ summary: "Remove task by id" })
  @ApiOkResponse({ description: "Returns removed task", type: Task })
  @ApiNotFoundResponse({ description: "Task not found" })
  @ApiParam({ name: "id", description: "ID of the task" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.taskService.remove(+id);
  }
}
