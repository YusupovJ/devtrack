import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateTaskDto } from "./dto/create-task.dto.js";
import { UpdateTaskDto } from "./dto/update-task.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Project } from "../project/entities/project.entity.js";
import {
  DataSource,
  EntityManager,
  FindOptionsOrder,
  FindOptionsWhere,
  ILike,
  MoreThan,
  MoreThanOrEqual,
  Not,
  Repository,
} from "typeorm";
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
        lock: { mode: "for_no_key_update" },
      });

      if (!status) throw new NotFoundException("Status not found");

      if (createTaskDto.assignedId) {
        const assigneeExists = await manager.exists(Member, {
          where: { id: createTaskDto.assignedId, workspaceId: creator.workspaceId },
        });

        if (!assigneeExists) throw new NotFoundException("Assignee not found");
      }

      if (createTaskDto.parentTaskId) {
        const parentTaskExists = await manager.exists(Task, {
          where: { id: createTaskDto.parentTaskId, projectId: project.id },
        });

        if (!parentTaskExists) throw new NotFoundException("Parent task not found");
      }

      const nextPosition = await this.getNextPosition(manager, status.id);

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

  async findOne(id: number, workspaceId: number) {
    const task = await this.taskRepo.findOne({
      where: { id, project: { workspaceId } },
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        deadline: true,
        position: true,
        assignee: { id: true, role: true },
        assigner: { id: true, role: true },
        status: { id: true, name: true },
        parentTask: { id: true, title: true, priority: true },
        comments: { id: true, body: true, updatedAt: true },
        attachments: { id: true, fileName: true, size: true, fileUrl: true, createdAt: true },
        createdAt: true,
        updatedAt: true,
      },
      relations: {
        assignee: true,
        assigner: true,
        attachments: true,
        comments: true,
        parentTask: true,
        status: true,
      },
    });

    if (!task) throw new NotFoundException("Task not found");

    return task;
  }

  async update(id: number, workspaceId: number, updateTaskDto: UpdateTaskDto) {
    return this.datasource.transaction(async (manager) => {
      const task = await manager.findOne(Task, {
        where: { id, project: { workspaceId } },
      });

      if (!task) throw new NotFoundException("Task not found");

      if (updateTaskDto.assignedId) {
        const exists = await manager.exists(Member, {
          where: { id: updateTaskDto.assignedId, workspaceId },
        });
        if (!exists) throw new NotFoundException("Assignee not found");
      }

      if (updateTaskDto.parentTaskId) {
        if (updateTaskDto.parentTaskId === task.id) {
          throw new BadRequestException("Task cannot be its own parent");
        }
        const exists = await manager.exists(Task, {
          where: { id: updateTaskDto.parentTaskId, projectId: task.projectId },
        });
        if (!exists) throw new NotFoundException("Parent task not found");

        let ancestorId: number | null = updateTaskDto.parentTaskId;
        while (ancestorId) {
          if (ancestorId === task.id) {
            throw new BadRequestException("Task cannot be a child of its own subtask");
          }
          const ancestor: Task | null = await manager.findOne(Task, {
            where: { id: ancestorId },
            select: { id: true, parentTaskId: true },
          });
          ancestorId = ancestor?.parentTaskId ?? null;
        }
      }

      const targetStatusId = updateTaskDto.statusId ?? task.statusId;

      // Either move from `task.statusId` (old) to `updateTaskDto.statusId` (new) changing position (or not) or update position in same status (updateTaskDto.statusId not provided)
      if (targetStatusId !== task.statusId || updateTaskDto.position !== undefined) {
        await this.moveTask(manager, task, targetStatusId, updateTaskDto.position);
      }

      const { statusId, position, ...rest } = updateTaskDto;
      Object.assign(task, rest);
      return manager.save(Task, task);
    });
  }

  async remove(id: number, workspaceId: number) {
    return this.datasource.transaction(async (manager) => {
      const task = await manager.findOne(Task, {
        where: { id, project: { workspaceId } },
        select: { id: true, statusId: true, position: true },
      });

      if (!task) throw new NotFoundException("Task not found");

      await manager.findOne(Status, {
        where: { id: task.statusId },
        select: { id: true },
        lock: { mode: "for_no_key_update" },
      });

      const current = await manager.findOne(Task, {
        where: { id, statusId: task.statusId },
        select: { id: true, position: true },
      });
      if (!current) throw new ConflictException("Task was changed, try again");

      await manager.update(Task, id, {
        deletedAt: new Date(),
        position: null,
      });

      await this.closeGap(manager, task.statusId, current.position);
    });
  }

  /**
   * @param manager - Entity manager
   * @param task - Task that's being moved
   * @param targetStatusId - Where task will be moving to
   * @param requestedPosition - Position where task will be moved to (if not provided will be moved to the end)
   */
  private async moveTask(manager: EntityManager, task: Task, targetStatusId: number, requestedPosition?: number) {
    const ids = [...new Set([task.statusId, targetStatusId])].sort((a, b) => a - b);
    for (const statusId of ids) {
      const status = await manager.findOne(Status, {
        where: { id: statusId, projectId: task.projectId },
        lock: { mode: "for_no_key_update" },
        select: { id: true },
      });
      if (!status) throw new NotFoundException("Status not found");
    }

    const current = await manager.findOne(Task, {
      where: { id: task.id, statusId: task.statusId },
      select: { id: true, position: true },
    });

    if (!current) throw new ConflictException("Task was changed, try again");

    task.position = current.position;

    await this.closeGap(manager, task.statusId, task.position);

    const nextPosition = await this.getNextPosition(manager, targetStatusId, task.id);
    const finalPosition = Math.min(requestedPosition ?? nextPosition, nextPosition);

    await manager.update(
      Task,
      { statusId: targetStatusId, position: MoreThanOrEqual(finalPosition), id: Not(task.id) },
      { position: () => "position + 1" },
    );

    task.statusId = targetStatusId;
    task.position = finalPosition;
  }

  /**
   * @param manager - Entity manager
   * @param statusId - In which status position will be changed
   * @param position - From which task position's will be changed
   */
  private async closeGap(manager: EntityManager, statusId: number, position: number | null) {
    if (position === null) return;

    await manager.update(
      Task,
      { statusId: statusId, position: MoreThan(position) },
      { position: () => "position - 1" },
    );
  }

  /**
   *
   * @param manager - Entity manager
   * @param statusId - In which status we're getting next position
   * @param excludeTaskId - Which task shouldn't been considered
   * @returns Next position in status
   */
  private async getNextPosition(manager: EntityManager, statusId: number, excludeTaskId?: number) {
    const lastTask = await manager.findOne(Task, {
      where: {
        statusId,
        ...(excludeTaskId !== undefined && { id: Not(excludeTaskId) }),
      },
      order: { position: "DESC" },
      select: { id: true, position: true },
    });

    return (lastTask?.position ?? 0) + 1;
  }
}
