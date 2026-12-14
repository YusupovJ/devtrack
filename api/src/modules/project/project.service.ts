import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateProjectDto } from "./dto/create-project.dto.js";
import { UpdateProjectDto } from "./dto/update-project.dto.js";
import { PaginationDto } from "../../common/dto/pagination.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Project } from "./entities/project.entity.js";
import { Repository } from "typeorm";
import { paginate } from "../../common/helpers/paginate.js";

@Injectable()
export class ProjectService {
  constructor(@InjectRepository(Project) private projectRepo: Repository<Project>) {}

  async create(workspaceId: number, createProjectDto: CreateProjectDto) {
    const newProject = this.projectRepo.create({
      name: createProjectDto.name,
      workspaceId,
    });

    return await this.projectRepo.save(newProject);
  }

  async findAll(workspaceId: number, query: PaginationDto) {
    return paginate(this.projectRepo, query, {
      where: { workspaceId },
      order: { createdAt: "DESC", id: "DESC" },
    });
  }

  async findOne(id: number, workspaceId: number) {
    const project = await this.projectRepo.findOne({
      where: { id, workspaceId },
    });

    if (!project) {
      throw new NotFoundException("Project not found");
    }

    return project;
  }

  async update(id: number, workspaceId: number, updateProjectDto: UpdateProjectDto) {
    const project = await this.findOne(id, workspaceId);

    Object.assign(project, updateProjectDto);
    return await this.projectRepo.save(project);
  }

  async remove(id: number, workspaceId: number) {
    // softDelete already adds "deletedAt IS NULL", so 0 affected rows = not found or already removed
    const result = await this.projectRepo.softDelete({ id, workspaceId });

    if (!result.affected) {
      throw new NotFoundException("Project not found");
    }
  }
}
