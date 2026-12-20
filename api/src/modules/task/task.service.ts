import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateTaskDto } from "./dto/create-task.dto.js";
import { UpdateTaskDto } from "./dto/update-task.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Project } from "../project/entities/project.entity.js";
import { DataSource, FindOptionsOrder, FindOptionsWhere, ILike, MoreThanOrEqual, Repository } from "typeorm";
import { Status } from "../status/entities/status.entity.js";
import { Member } from "../member/entities/member.entity.js";
import { Task } from "./entities/task.entity.js";
import { MemberRequestObject } from "../member/types/index.js";
import { paginate } from "../../common/helpers/paginate.js";
import { escapeLike } from "../../common/helpers/escape-like.js";
import { FindAllTasksDto } from "./dto/find-all-tasks.dto.js";

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task) private taskRepo: Repository<Task>,
    private datasource: DataSource,
  ) {}
  async create(createTaskDto: CreateTaskDto, creator: MemberRequestObject) {
    return this.datasource.transaction(async (manager) => {
      const project = await manager.findOne(Project, {
        where: { id: createTaskDto.projectId, workspaceId: creator.workspaceId },
        select: { id: true },
      });

      if (!project) throw new NotFoundException("Project not found");

      const status = await manager.findOne(Status, {
        where: { id: createTaskDto.statusId, projectId: project.id },
        select: { id: true },
        lock: { mode: "pessimistic_write" },
      });

      if (!status) throw new NotFoundException("Status not found");

      if (createTaskDto.assignedId) {
        const assigneeExists = await manager.exists(Member, {
          where: { id: createTaskDto.assignedId, workspaceId: creator.workspaceId },
        });

        if (!assigneeExists) throw new NotFoundException("Assignee not found");
      }

      const maxPosition = await manager.maximum(Task, "position", { statusId: status.id });
      const nextPosition = (maxPosition ?? 0) + 1;

      const newTask = manager.create(Task, {
        ...createTaskDto,
        position: Math.min(nextPosition, createTaskDto.position),
        assignedById: creator.id,
      });

      // Updating next tasks positions
      if (createTaskDto.position < nextPosition) {
        await manager.update(
          Task,
          { statusId: status.id, position: MoreThanOrEqual(newTask.position) },
          {
            position: () => "position + 1",
          },
        );
      }

      return manager.save(Task, newTask);
    });
  }

  async findAll(workspaceId: number, query: FindAllTasksDto) {
    const { projectId, statusId, assignedId, priority, search, sortBy, order } = query;

    const where: FindOptionsWhere<Task> = { project: { workspaceId } };

    if (projectId !== undefined) where.projectId = projectId;
    if (statusId !== undefined) where.statusId = statusId;
    if (assignedId !== undefined) where.assignedId = assignedId;
    if (priority !== undefined) where.priority = priority;
    if (search) where.title = ILike(`%${escapeLike(search)}%`);

    const orderBy: FindOptionsOrder<Task> = {};
    orderBy[sortBy] = { direction: order, nulls: "LAST" };
    orderBy.id = order;

    return paginate(this.taskRepo, query, { where, order: orderBy });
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
