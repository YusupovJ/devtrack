import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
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
import { Workspace } from "./entities/workspace.entity.js";
import { AuthRequired } from "../../common/decorators/auth-required.decorator.js";
import { AuthPayload } from "../../common/decorators/auth-payload.decorator.js";

@Controller("workspace")
@ApiTags("Workspaces")
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Post()
  @ApiOperation({ summary: "Create workspace" })
  @ApiCreatedResponse({ description: "Returns created workspace", type: Workspace })
  @AuthRequired()
  create(@Body() createWorkspaceDto: CreateWorkspaceDto, @AuthPayload("userId") userId: number) {
    return this.workspaceService.create(createWorkspaceDto, userId);
  }

  @ApiOperation({ summary: "Find all workspaces" })
  @ApiOkResponse({ description: "Returns list of workspaces", type: [Workspace] })
  @Get()
  findAll() {
    return this.workspaceService.findAll();
  }

  @ApiOperation({ summary: "Find workspace by id" })
  @ApiOkResponse({ description: "Returns found workspace", type: Workspace })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.workspaceService.findOne(+id);
  }

  @ApiOperation({ summary: "Update workspace by id" })
  @ApiOkResponse({ description: "Returns updated workspace", type: Workspace })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateWorkspaceDto: UpdateWorkspaceDto) {
    return this.workspaceService.update(+id, updateWorkspaceDto);
  }

  @ApiOperation({ summary: "Remove workspace by id" })
  @ApiOkResponse({ description: "Returns removed workspace", type: Workspace })
  @ApiNotFoundResponse({ description: "Workspace not found" })
  @ApiParam({ name: "id", description: "ID of the workspace" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.workspaceService.remove(+id);
  }
}
