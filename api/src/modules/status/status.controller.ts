import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpCode, HttpStatus } from "@nestjs/common";
import { StatusService } from "./status.service.js";
import { CreateStatusDto } from "./dto/create-status.dto.js";
import { UpdateStatusDto } from "./dto/update-status.dto.js";
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { StatusResponseDto } from "./dto/status-response.dto.js";
import { CheckMembership } from "../member/decorators/check-membership.decorator.js";
import { MemberRoleEnum } from "../member/entities/member-role.enum.js";
import { CurrentMember } from "../member/decorators/current-member.decorator.js";

@Controller("project/:projectId/status")
@ApiTags("Status")
@ApiParam({ name: "projectId", description: "ID of the project" })
export class StatusController {
  constructor(private readonly statusService: StatusService) {}

  @ApiOperation({ summary: "Create status" })
  @ApiCreatedResponse({ description: "Returns created status", type: StatusResponseDto })
  @ApiNotFoundResponse({ description: "Project not found" })
  @ApiConflictResponse({ description: "Status with this name already exists in the project" })
  @Post()
  @CheckMembership([MemberRoleEnum.ADMIN, MemberRoleEnum.OWNER])
  create(
    @Param("projectId", ParseIntPipe) projectId: number,
    @CurrentMember("workspaceId") workspaceId: number,
    @Body() createStatusDto: CreateStatusDto,
  ): Promise<StatusResponseDto> {
    return this.statusService.create(projectId, workspaceId, createStatusDto);
  }

  @ApiOperation({ summary: "Find all statuses of the project" })
  @ApiOkResponse({ description: "Returns list of statuses in creation order", type: [StatusResponseDto] })
  @ApiNotFoundResponse({ description: "Project not found" })
  @Get()
  @CheckMembership()
  findAll(
    @Param("projectId", ParseIntPipe) projectId: number,
    @CurrentMember("workspaceId") workspaceId: number,
  ): Promise<StatusResponseDto[]> {
    return this.statusService.findAll(projectId, workspaceId);
  }

  @ApiOperation({ summary: "Find status by id" })
  @ApiOkResponse({ description: "Returns found status", type: StatusResponseDto })
  @ApiNotFoundResponse({ description: "Project or status not found" })
  @ApiParam({ name: "id", description: "ID of the status" })
  @Get(":id")
  @CheckMembership()
  findOne(
    @Param("id", ParseIntPipe) id: number,
    @Param("projectId", ParseIntPipe) projectId: number,
    @CurrentMember("workspaceId") workspaceId: number,
  ): Promise<StatusResponseDto> {
    return this.statusService.findOne(id, projectId, workspaceId);
  }

  @ApiOperation({ summary: "Update status by id" })
  @ApiOkResponse({ description: "Returns updated status", type: StatusResponseDto })
  @ApiNotFoundResponse({ description: "Project or status not found" })
  @ApiConflictResponse({ description: "Status with this name already exists in the project" })
  @ApiParam({ name: "id", description: "ID of the status" })
  @Patch(":id")
  @CheckMembership([MemberRoleEnum.ADMIN, MemberRoleEnum.OWNER])
  update(
    @Param("id", ParseIntPipe) id: number,
    @Param("projectId", ParseIntPipe) projectId: number,
    @CurrentMember("workspaceId") workspaceId: number,
    @Body() updateStatusDto: UpdateStatusDto,
  ): Promise<StatusResponseDto> {
    return this.statusService.update(id, projectId, workspaceId, updateStatusDto);
  }

  @ApiOperation({ summary: "Remove status by id" })
  @ApiNoContentResponse({ description: "Status removed" })
  @ApiNotFoundResponse({ description: "Project or status not found" })
  @ApiConflictResponse({ description: "Status has tasks or it is the last status in the project" })
  @ApiParam({ name: "id", description: "ID of the status" })
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @CheckMembership([MemberRoleEnum.ADMIN, MemberRoleEnum.OWNER])
  remove(
    @Param("id", ParseIntPipe) id: number,
    @Param("projectId", ParseIntPipe) projectId: number,
    @CurrentMember("workspaceId") workspaceId: number,
  ): Promise<void> {
    return this.statusService.remove(id, projectId, workspaceId);
  }
}
