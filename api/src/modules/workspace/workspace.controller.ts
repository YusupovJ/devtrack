import { Controller, Get, Post, Body, Patch, Delete, Query, HttpCode, HttpStatus } from "@nestjs/common";
import { WorkspaceService } from "./workspace.service.js";
import { CreateWorkspaceDto } from "./dto/create-workspace.dto.js";
import { UpdateWorkspaceDto } from "./dto/update-workspace.dto.js";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { WorkspaceResponseDto } from "./dto/workspace-response.dto.js";
import { AuthRequired } from "../../common/decorators/auth-required.decorator.js";
import { AuthPayload } from "../../common/decorators/auth-payload.decorator.js";
import { ApiPaginatedResponse } from "../../common/decorators/api-paginated-response.decorator.js";
import { PaginationDto } from "../../common/dto/pagination.dto.js";
import { CheckMembership } from "../member/decorators/check-membership.decorator.js";
import { MemberRoleEnum } from "../member/entities/member-role.enum.js";
import { CurrentMember } from "../member/decorators/current-member.decorator.js";

@Controller("workspace")
@ApiTags("Workspaces")
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @ApiOperation({ summary: "Create workspace" })
  @ApiCreatedResponse({ description: "Returns created workspace", type: WorkspaceResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed" })
  @ApiConflictResponse({ description: "Workspace with this slug already exists" })
  @Post()
  @AuthRequired()
  create(
    @Body() createWorkspaceDto: CreateWorkspaceDto,
    @AuthPayload("userId") userId: number,
  ): Promise<WorkspaceResponseDto> {
    return this.workspaceService.create(userId, createWorkspaceDto);
  }

  @ApiOperation({ summary: "Find all workspaces" })
  @ApiPaginatedResponse(WorkspaceResponseDto, "Returns paginated list of workspaces of current user")
  @Get()
  @AuthRequired()
  findAll(@Query() query: PaginationDto, @AuthPayload("userId") userId: number) {
    return this.workspaceService.findAll(userId, query);
  }

  // "current" = workspace from x-workspace-slug header, resolved by MembershipGuard.
  // Single source of the workspace for all routes: guard checks role in the same workspace the service works with
  @ApiOperation({ summary: "Find current workspace" })
  @ApiOkResponse({ description: "Returns current workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @Get("current")
  @CheckMembership()
  findCurrent(@CurrentMember("workspaceId") workspaceId: number): Promise<WorkspaceResponseDto> {
    return this.workspaceService.findOne(workspaceId);
  }

  @ApiOperation({ summary: "Update current workspace" })
  @ApiOkResponse({ description: "Returns updated workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiConflictResponse({ description: "Workspace with this slug already exists" })
  @Patch("current")
  @CheckMembership([MemberRoleEnum.OWNER])
  update(
    @CurrentMember("workspaceId") workspaceId: number,
    @Body() updateWorkspaceDto: UpdateWorkspaceDto,
  ): Promise<WorkspaceResponseDto> {
    return this.workspaceService.update(workspaceId, updateWorkspaceDto);
  }

  @ApiOperation({ summary: "Remove current workspace" })
  @ApiNoContentResponse({ description: "Workspace removed" })
  @Delete("current")
  @HttpCode(HttpStatus.NO_CONTENT)
  @CheckMembership([MemberRoleEnum.OWNER])
  remove(@CurrentMember("workspaceId") workspaceId: number): Promise<void> {
    return this.workspaceService.remove(workspaceId);
  }
}
