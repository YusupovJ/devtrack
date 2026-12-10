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
  ApiForbiddenResponse,
  ApiNoContentResponse,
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
  @ApiBadRequestResponse({ description: "Invalid pagination params" })
  @Get()
  @AuthRequired()
  findAll(@Query() query: PaginationDto, @AuthPayload("userId") userId: number) {
    return this.workspaceService.findAll(query, userId);
  }

  @ApiOperation({ summary: "Find workspace by id or slug" })
  @ApiOkResponse({ description: "Returns found workspace", type: WorkspaceResponseDto })
  @ApiNotFoundResponse({ description: "Workspace not found or current user is not its member" })
  @ApiParam({ name: "idOrSlug", description: "ID or slug of the workspace" })
  @Get(":idOrSlug")
  @AuthRequired()
  findOne(@Param("idOrSlug") idOrSlug: string, @AuthPayload("userId") userId: number): Promise<WorkspaceResponseDto> {
    return this.workspaceService.findOne(idOrSlug, userId);
  }

  @ApiOperation({ summary: "Update workspace by id" })
  @ApiOkResponse({ description: "Returns updated workspace", type: WorkspaceResponseDto })
  @ApiBadRequestResponse({ description: "Validation failed or id is not a number" })
  @ApiForbiddenResponse({ description: "Only owner or admin can update workspace" })
  @ApiNotFoundResponse({ description: "Workspace not found or current user is not its member" })
  @ApiConflictResponse({ description: "Workspace with this slug already exists" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Patch(":id")
  @AuthRequired()
  update(
    @Param("id", ParseIntPipe) id: number,
    @AuthPayload("userId") userId: number,
    @Body() updateWorkspaceDto: UpdateWorkspaceDto,
  ): Promise<WorkspaceResponseDto> {
    return this.workspaceService.update(id, userId, updateWorkspaceDto);
  }

  @ApiOperation({ summary: "Remove workspace by id" })
  @ApiNoContentResponse({ description: "Workspace removed" })
  @ApiBadRequestResponse({ description: "Id is not a number" })
  @ApiForbiddenResponse({ description: "Only owner can remove workspace" })
  @ApiNotFoundResponse({ description: "Workspace not found or current user is not its member" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @AuthRequired()
  remove(@Param("id", ParseIntPipe) id: number, @AuthPayload("userId") userId: number): Promise<void> {
    return this.workspaceService.remove(id, userId);
  }
}
