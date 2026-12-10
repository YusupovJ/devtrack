import { Controller, Get, Post, Body, Patch, Param, Delete } from "@nestjs/common";
import { ProjectService } from "./project.service.js";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { UpdateProjectDto } from "./dto/update-project.dto.js";
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { ProjectResponseDto } from "./dto/project-response.dto.js";

@Controller("project")
@ApiTags("Projects")
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @ApiOperation({ summary: "Create project" })
  @ApiCreatedResponse({ description: "Returns created project", type: ProjectResponseDto })
  @Post()
  create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectService.create(createProjectDto);
  }

  @ApiOperation({ summary: "Find all projects" })
  @ApiOkResponse({ description: "Returns list of projects", type: [ProjectResponseDto] })
  @Get()
  findAll() {
    return this.projectService.findAll();
  }

  @ApiOperation({ summary: "Find project by id" })
  @ApiOkResponse({ description: "Returns found project", type: ProjectResponseDto })
  @ApiNotFoundResponse({ description: "Project not found" })
  @ApiParam({ name: "id", description: "ID of the project" })
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.projectService.findOne(+id);
  }

  @ApiOperation({ summary: "Update project by id" })
  @ApiOkResponse({ description: "Returns updated project", type: ProjectResponseDto })
  @ApiNotFoundResponse({ description: "Project not found" })
  @ApiParam({ name: "id", description: "ID of the project" })
  @Patch(":id")
  update(@Param("id") id: string, @Body() updateProjectDto: UpdateProjectDto) {
    return this.projectService.update(+id, updateProjectDto);
  }

  @ApiOperation({ summary: "Remove project by id" })
  @ApiOkResponse({ description: "Returns removed project", type: ProjectResponseDto })
  @ApiNotFoundResponse({ description: "Project not found" })
  @ApiParam({ name: "id", description: "ID of the project" })
  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.projectService.remove(+id);
  }
}
