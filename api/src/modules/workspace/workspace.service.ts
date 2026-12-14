import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { CreateWorkspaceDto } from "./dto/create-workspace.dto.js";
import { UpdateWorkspaceDto } from "./dto/update-workspace.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "../user/entities/user.entity.js";
import { DataSource, Repository } from "typeorm";
import { Member } from "../member/entities/member.entity.js";
import { MemberRoleEnum } from "../member/entities/member-role.enum.js";
import { Workspace } from "./entities/workspace.entity.js";
import { PaginationDto } from "../../common/dto/pagination.dto.js";
import { paginate } from "../../common/helpers/paginate.js";

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
    private dataSource: DataSource,
  ) {}

  async create(userId: number, createWorkspaceDto: CreateWorkspaceDto) {
    return this.dataSource.transaction(async (manager) => {
      const userExists = await manager.exists(User, {
        where: { id: userId },
      });

      if (!userExists) {
        throw new UnauthorizedException("User not found");
      }

      const workspaceExists = await manager.exists(Workspace, {
        where: { slug: createWorkspaceDto.slug },
        withDeleted: true,
      });

      if (workspaceExists) {
        throw new ConflictException("Workspace with this slug already exists");
      }

      const newWorkspace = manager.create(Workspace, {
        name: createWorkspaceDto.name,
        slug: createWorkspaceDto.slug,
        ownerId: userId,
      });

      await manager.save(newWorkspace);

      await manager.save(Member, {
        role: MemberRoleEnum.OWNER,
        userId,
        workspaceId: newWorkspace.id,
      });

      return newWorkspace;
    });
  }

  async findAll(userId: number, query: PaginationDto) {
    return paginate<Workspace>(this.workspaceRepo, query, {
      where: {
        members: { userId },
      },
      order: { createdAt: "DESC", id: "DESC" },
    });
  }

  // Access is checked by MembershipGuard (role in this exact workspace), so no ownerId filter here
  async findOne(id: number) {
    const workspace = await this.workspaceRepo.findOne({
      where: { id },
    });

    if (!workspace) {
      throw new NotFoundException("Workspace not found");
    }

    return workspace;
  }

  async update(id: number, updateWorkspaceDto: UpdateWorkspaceDto) {
    const workspace = await this.findOne(id);

    if (updateWorkspaceDto.slug && updateWorkspaceDto.slug !== workspace.slug) {
      const workspaceExists = await this.workspaceRepo.exists({
        where: { slug: updateWorkspaceDto.slug },
        withDeleted: true,
      });

      if (workspaceExists) {
        throw new ConflictException("Workspace with this slug already exists");
      }
    }

    Object.assign(workspace, updateWorkspaceDto);

    return await this.workspaceRepo.save(workspace);
  }

  async remove(id: number) {
    await this.workspaceRepo.softDelete({ id });
  }
}
