import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ProjectService } from "./project.service.js";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { UpdateProjectDto } from "./dto/update-project.dto.js";
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { ProjectResponseDto } from "./dto/project-response.dto.js";
import { PaginationDto } from "../../common/dto/pagination.dto.js";
import { CheckMembership } from "../member/decorators/check-membership.decorator.js";
import { MemberRoleEnum } from "../member/entities/member-role.enum.js";
import { ApiPaginatedResponse } from "../../common/decorators/api-paginated-response.decorator.js";

@Controller("workspace/:workspaceId/project")
@ApiTags("Projects")
@ApiParam({ name: "workspaceId", description: "ID of the workspace" })
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @ApiOperation({ summary: "Create project" })
  @ApiCreatedResponse({ description: "Returns created project", type: ProjectResponseDto })
  @Post()
  @CheckMembership([MemberRoleEnum.ADMIN, MemberRoleEnum.OWNER])
  create(@Body() createProjectDto: CreateProjectDto, @Param("workspaceId", ParseIntPipe) workspaceId: number) {
    return this.projectService.create(createProjectDto, workspaceId);
  }

  @ApiOperation({ summary: "Find all projects" })
  @ApiPaginatedResponse(ProjectResponseDto, "Returns list of projects")
  @Get()
  @CheckMembership()
  findAll(@Param("workspaceId", ParseIntPipe) workspaceId: number, @Query() query: PaginationDto) {
    return this.projectService.findAll(query, workspaceId);
  }

  @ApiOperation({ summary: "Find project by id" })
  @ApiOkResponse({ description: "Returns found project", type: ProjectResponseDto })
  @ApiNotFoundResponse({ description: "Project not found" })
  @Get(":id")
  @CheckMembership()
  findOne(@Param("id", ParseIntPipe) id: number, @Param("workspaceId", ParseIntPipe) workspaceId: number) {
    return this.projectService.findOne(id, workspaceId);
  }

  @ApiOperation({ summary: "Update project by id" })
  @ApiOkResponse({ description: "Returns updated project", type: ProjectResponseDto })
  @ApiNotFoundResponse({ description: "Project not found" })
  @Patch(":id")
  @CheckMembership([MemberRoleEnum.ADMIN, MemberRoleEnum.OWNER])
  update(
    @Param("id", ParseIntPipe) id: number,
    @Param("workspaceId", ParseIntPipe) workspaceId: number,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectService.update(id, workspaceId, updateProjectDto);
  }

  @ApiOperation({ summary: "Remove project by id" })
  @ApiNoContentResponse({ description: "Removes project" })
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @CheckMembership([MemberRoleEnum.ADMIN, MemberRoleEnum.OWNER])
  remove(@Param("id", ParseIntPipe) id: number, @Param("workspaceId", ParseIntPipe) workspaceId: number) {
    return this.projectService.remove(id, workspaceId);
  }
}
