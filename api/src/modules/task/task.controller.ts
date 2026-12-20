import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from "@nestjs/common";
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
import { TaskResponseDto } from "./dto/task-response.dto.js";
import { CheckMembership } from "../member/decorators/check-membership.decorator.js";
import { MemberRoleEnum } from "../member/entities/member-role.enum.js";
import { CurrentMember } from "../member/decorators/current-member.decorator.js";
import { type MemberRequestObject } from "../member/types/index.js";
import { FindAllTasksDto } from "./dto/find-all-tasks.dto.js";
import { ApiPaginatedResponse } from "../../common/decorators/api-paginated-response.decorator.js";

@Controller("task")
@ApiTags("Tasks")
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @ApiOperation({ summary: "Create task" })
  @ApiCreatedResponse({ description: "Returns created task", type: TaskResponseDto })
  @ApiNotFoundResponse({ description: "Project, status, assignee not found" })
  @Post()
  @CheckMembership([MemberRoleEnum.OWNER, MemberRoleEnum.ADMIN, MemberRoleEnum.MEMBER])
  create(@Body() createTaskDto: CreateTaskDto, @CurrentMember() creator: MemberRequestObject) {
    return this.taskService.create(createTaskDto, creator);
  }

  @ApiOperation({ summary: "Find all tasks" })
  @ApiPaginatedResponse(TaskResponseDto, "Returns list of tasks")
  @Get()
  @CheckMembership()
  findAll(@CurrentMember("workspaceId") workspaceId: number, @Query() query: FindAllTasksDto) {
    return this.taskService.findAll(workspaceId, query);
  }

  @ApiOperation({ summary: "Find task by id" })
  @ApiOkResponse({ description: "Returns found task", type: TaskResponseDto })
  @ApiNotFoundResponse({ description: "Task not found" })
  @ApiParam({ name: "id", description: "ID of the task" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.taskService.findOne(+id);
  }

  @ApiOperation({ summary: "Update task by id" })
  @ApiOkResponse({ description: "Returns updated task", type: TaskResponseDto })
  @ApiNotFoundResponse({ description: "Task not found" })
  @ApiParam({ name: "id", description: "ID of the task" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.taskService.update(+id, updateTaskDto);
  }

  @ApiOperation({ summary: "Remove task by id" })
  @ApiOkResponse({ description: "Returns removed task", type: TaskResponseDto })
  @ApiNotFoundResponse({ description: "Task not found" })
  @ApiParam({ name: "id", description: "ID of the task" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.taskService.remove(+id);
  }
}
