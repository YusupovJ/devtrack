import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from "@nestjs/common";
import { WorkspaceService } from "./workspace.service.js";
import { CreateWorkspaceDto } from "./dto/create-workspace.dto.js";
import { UpdateWorkspaceDto } from "./dto/update-workspace.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { WorkspaceResponseDto } from "./dto/workspace-response.dto.js";
import { AuthRequired } from "../../common/decorators/auth-required.decorator.js";
import { AuthPayload } from "../../common/decorators/auth-payload.decorator.js";
import { ApiPaginatedResponse } from "../../common/decorators/api-paginated-response.decorator.js";
import { PaginationDto } from "../../common/dto/pagination.dto.js";

@Controller("workspace")
@ApiTags("Workspaces")
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Post()
  @ApiOperation({ summary: "Create workspace" })
  @ApiCreatedResponse({ description: "Returns created workspace", type: WorkspaceResponseDto })
  @AuthRequired()
  create(@Body() createWorkspaceDto: CreateWorkspaceDto, @AuthPayload("userId") userId: number) {
    return this.workspaceService.create(createWorkspaceDto, userId);
  }

  @ApiOperation({ summary: "Find all workspaces" })
  @ApiPaginatedResponse(WorkspaceResponseDto, "Returns paginated list of workspaces of current user")
  @Get()
  @AuthRequired()
  findAll(@Query() query: PaginationDto, @AuthPayload("userId") userId: number) {
    return this.workspaceService.findAll(query, userId);
  }

  @ApiOperation({ summary: "Find workspace by id" })
  @ApiOkResponse({ description: "Returns found workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Get(":idOrSlug")
  @AuthRequired()
  findOne(@Param("idOrSlug") idOrSlug: string, @AuthPayload("userId") userId: number) {
    return this.workspaceService.findOne(idOrSlug, userId);
  }

  @ApiOperation({ summary: "Update workspace by id" })
  @ApiOkResponse({ description: "Returns updated workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Patch(":id")
  @AuthRequired()
  update(@Param("id", ParseIntPipe) id: number, @Body() updateWorkspaceDto: UpdateWorkspaceDto) {
    return this.workspaceService.update(id, updateWorkspaceDto);
  }

  @ApiOperation({ summary: "Remove workspace by id" })
  @ApiOkResponse({ description: "Returns removed workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.workspaceService.remove(+id);
  }
}
