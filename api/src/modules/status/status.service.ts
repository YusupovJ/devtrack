import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { CreateStatusDto } from "./dto/create-status.dto.js";
import { UpdateStatusDto } from "./dto/update-status.dto.js";
import { Status } from "./entities/status.entity.js";
import { Project } from "../project/entities/project.entity.js";
import { Task } from "../task/entities/task.entity.js";

@Injectable()
export class StatusService {
  constructor(
    @InjectRepository(Status) private statusRepo: Repository<Status>,
    private dataSource: DataSource,
  ) {}

  async create(projectId: number, workspaceId: number, createStatusDto: CreateStatusDto) {
    await this.ensureProjectExists(projectId, workspaceId);
    await this.ensureNameIsFree(createStatusDto.name, projectId);

    const newStatus = this.statusRepo.create({
      name: createStatusDto.name,
      isDone: createStatusDto.isDone ?? false,
      projectId,
    });

    return await this.statusRepo.save(newStatus);
  }

  async findAll(projectId: number, workspaceId: number) {
    await this.ensureProjectExists(projectId, workspaceId);

    return this.statusRepo.find({
      where: { projectId },
      order: { createdAt: "ASC", id: "ASC" },
    });
  }

  async findOne(id: number, projectId: number, workspaceId: number) {
    await this.ensureProjectExists(projectId, workspaceId);

    const status = await this.statusRepo.findOne({
      where: { id, projectId },
    });

    if (!status) {
      throw new NotFoundException("Status not found");
    }

    return status;
  }

  async update(id: number, projectId: number, workspaceId: number, updateStatusDto: UpdateStatusDto) {
    const status = await this.findOne(id, projectId, workspaceId);

    if (updateStatusDto.name && updateStatusDto.name !== status.name) {
      await this.ensureNameIsFree(updateStatusDto.name, projectId);
    }

    Object.assign(status, updateStatusDto);
    return await this.statusRepo.save(status);
  }

  async remove(id: number, projectId: number, workspaceId: number) {
    await this.dataSource.transaction(async (manager) => {
      const project = await manager.findOne(Project, {
        where: { id: projectId, workspaceId },
        select: { id: true },
        lock: { mode: "for_no_key_update" },
      });

      if (!project) {
        throw new NotFoundException("Project not found");
      }

      const statusExists = await manager.exists(Status, {
        where: { id, projectId },
      });

      if (!statusExists) {
        throw new NotFoundException("Status not found");
      }

      const hasTasks = await manager.exists(Task, {
        where: { statusId: id },
      });

      if (hasTasks) {
        throw new ConflictException("Status has tasks, move them to another status first");
      }

      const statusesCount = await manager.count(Status, {
        where: { projectId },
      });

      if (statusesCount <= 1) {
        throw new ConflictException("Project must have at least one status");
      }

      await manager.softDelete(Status, { id, projectId });
    });
  }

  private async ensureProjectExists(projectId: number, workspaceId: number) {
    const projectExists = await this.dataSource.manager.exists(Project, {
      where: { id: projectId, workspaceId },
    });

    if (!projectExists) {
      throw new NotFoundException("Project not found");
    }
  }

  private async ensureNameIsFree(name: string, projectId: number) {
    const nameTaken = await this.statusRepo.exists({
      where: { name, projectId },
    });

    if (nameTaken) {
      throw new ConflictException("Status with this name already exists in the project");
    }
  }
}
