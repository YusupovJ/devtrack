import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateWorkspaceDto } from "./dto/create-workspace.dto.js";
import { UpdateWorkspaceDto } from "./dto/update-workspace.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "../user/entities/user.entity.js";
import { Repository } from "typeorm";
import { Member } from "../member/entities/member.entity.js";
import { MemberRole } from "../member/entities/member-role.enum.js";
import { Workspace } from "./entities/workspace.entity.js";

@Injectable()
export class WorkspaceService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Member) private memberRepo: Repository<Member>,
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
  ) {}

  async create(createWorkspaceDto: CreateWorkspaceDto, userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    const member = await this.memberRepo.save({
      role: MemberRole.OWNER,
      userId,
    });

    const workspace = await this.workspaceRepo.findOne({
      where: { slug: createWorkspaceDto.slug },
    });

    if (workspace) {
      throw new ConflictException("Workspace with this slug already exists");
    }

    const newWorkspace = await this.workspaceRepo.save({
      name: createWorkspaceDto.name,
      slug: createWorkspaceDto.slug,
      ownerId: member.id,
    });

    return newWorkspace;
  }

  findAll() {
    return `This action returns all workspace`;
  }

  findOne(id: number) {
    return `This action returns a #${id} workspace`;
  }

  update(id: number, updateWorkspaceDto: UpdateWorkspaceDto) {
    return `This action updates a #${id} workspace`;
  }

  remove(id: number) {
    return `This action removes a #${id} workspace`;
  }
}
