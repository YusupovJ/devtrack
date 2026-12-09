import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateWorkspaceDto } from "./dto/create-workspace.dto.js";
import { UpdateWorkspaceDto } from "./dto/update-workspace.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "../user/entities/user.entity.js";
import { DataSource, FindOptionsWhere, Repository } from "typeorm";
import { Member } from "../member/entities/member.entity.js";
import { MemberRole } from "../member/entities/member-role.enum.js";
import { Workspace } from "./entities/workspace.entity.js";
import { PaginationDto } from "../../common/dto/pagination.dto.js";
import { paginate } from "../../common/helpers/paginate.js";

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Member) private memberRepo: Repository<Member>,
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
    private dataSource: DataSource,
  ) {}

  async create(createWorkspaceDto: CreateWorkspaceDto, userId: number) {
    return this.dataSource.transaction(async (manager) => {
      const userExists = await manager.exists(User, {
        where: { id: userId },
      });

      if (!userExists) {
        throw new NotFoundException("User not found");
      }

      const workspaceExists = await manager.exists(Workspace, {
        where: { slug: createWorkspaceDto.slug },
        withDeleted: true,
      });

      if (workspaceExists) {
        throw new ConflictException("Workspace with this slug already exists");
      }

      const newWorkspace = await manager.save(Workspace, {
        name: createWorkspaceDto.name,
        slug: createWorkspaceDto.slug,
        ownerId: userId,
      });

      await manager.save(Member, {
        role: MemberRole.OWNER,
        userId,
        workspaceId: newWorkspace.id,
      });

      return newWorkspace;
    });
  }

  async findAll(query: PaginationDto, userId: number) {
    return paginate<Workspace>(this.workspaceRepo, query, {
      where: {
        members: { userId },
      },
      order: { createdAt: "DESC", id: "DESC" },
    });
  }

  async findOne(idOrSlug: string, userId: number) {
    const userExists = await this.userRepo.exists({
      where: { id: userId },
    });

    if (!userExists) {
      throw new NotFoundException("User not found");
    }

    const where: FindOptionsWhere<Workspace> = /^\d+$/.test(idOrSlug) ? { id: Number(idOrSlug) } : { slug: idOrSlug };

    const workspace = await this.workspaceRepo.findOne({
      where: {
        ...where,
        members: { userId },
      },
    });

    if (!workspace) {
      throw new NotFoundException("Workspace not found");
    }

    return workspace;
  }

  async update(id: number, updateWorkspaceDto: UpdateWorkspaceDto) {
    return `This action updates a #${id} workspace`;
  }

  remove(id: number) {
    return `This action removes a #${id} workspace`;
  }
}
