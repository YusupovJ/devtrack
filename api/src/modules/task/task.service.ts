import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateTaskDto } from "./dto/create-task.dto.js";
import { UpdateTaskDto } from "./dto/update-task.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Project } from "../project/entities/project.entity.js";
import { Repository } from "typeorm";
import { Status } from "../status/entities/status.entity.js";

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Project) private projectRepo: Repository<Project>,
    @InjectRepository(Status) private statusRepo: Repository<Status>,
  ) {}
  async create(createTaskDto: CreateTaskDto, assignedById: number) {
    const projectExists = await this.projectRepo.exists({
      where: { id: createTaskDto.projectId },
    });

    if (!projectExists) throw new NotFoundException("Project not found");

    const statusExists = await this.statusRepo.exists({
      where: { id: createTaskDto.statusId },
    });

    if (!statusExists) throw new NotFoundException("Status not found");
  }

  findAll() {
    return `This action returns all task`;
  }

  findOne(id: number) {
    return `This action returns a #${id} task`;
  }

  update(id: number, updateTaskDto: UpdateTaskDto) {
    return `This action updates a #${id} task`;
  }

  remove(id: number) {
    return `This action removes a #${id} task`;
  }
}
