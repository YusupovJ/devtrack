import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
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

@Controller("workspace")
@ApiTags("Workspaces")
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Post()
  @ApiOperation({ summary: "Create workspace" })
  @ApiCreatedResponse({ description: "Returns created workspace", type: WorkspaceResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed" })
  @ApiConflictResponse({ description: "Workspace with this slug already exists" })
  @AuthRequired()
  create(
    @Body() createWorkspaceDto: CreateWorkspaceDto,
    @AuthPayload("userId") userId: number,
  ): Promise<WorkspaceResponseDto> {
    return this.workspaceService.create(createWorkspaceDto, userId);
  }

  @ApiOperation({ summary: "Find all workspaces" })
  @ApiPaginatedResponse(WorkspaceResponseDto, "Returns paginated list of workspaces of current user")
  @Get()
  @AuthRequired()
  findAll(@Query() query: PaginationDto, @AuthPayload("userId") userId: number) {
    return this.workspaceService.findAll(query, userId);
  }

  @ApiOperation({ summary: "Find workspace by id or slug" })
  @ApiOkResponse({ description: "Returns found workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @Get(":idOrSlug")
  @CheckMembership([], "idOrSlug", { description: "ID or slug of the workspace" })
  findOne(@Param("idOrSlug") idOrSlug: string): Promise<WorkspaceResponseDto> {
    return this.workspaceService.findOne(idOrSlug);
  }

  @ApiOperation({ summary: "Update workspace by id" })
  @ApiOkResponse({ description: "Returns updated workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiConflictResponse({ description: "Workspace with this slug already exists" })
  @Patch(":id")
  @CheckMembership([MemberRoleEnum.OWNER], "id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateWorkspaceDto: UpdateWorkspaceDto,
  ): Promise<WorkspaceResponseDto> {
    return this.workspaceService.update(id, updateWorkspaceDto);
  }

  @ApiOperation({ summary: "Remove workspace by id" })
  @ApiNoContentResponse({ description: "Workspace removed" })
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @CheckMembership([MemberRoleEnum.OWNER], "id")
  remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    return this.workspaceService.remove(id);
  }
}
