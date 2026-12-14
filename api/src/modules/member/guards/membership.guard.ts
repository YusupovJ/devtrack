import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Reflector } from "@nestjs/core";
import { Member } from "../entities/member.entity.js";
import { MemberRequest } from "../types/index.js";
import { MembershipOptions } from "../decorators/membership-options.decorator.js";

@Injectable()
export class MembershipGuard implements CanActivate {
  constructor(
    @InjectRepository(Member) private memberRepo: Repository<Member>,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<MemberRequest>();

    const { roles } = this.reflector.get(MembershipOptions, context.getHandler());
    const workspaceSlug = req.headers["x-workspace-slug"];
    const userId = req.payload.userId;

    if (!workspaceSlug || typeof workspaceSlug !== "string") {
      throw new BadRequestException("Workspace slug isn't provided");
    }

    const member = await this.memberRepo.findOne({
      where: { userId, workspace: { slug: workspaceSlug } },
      select: {
        id: true,
        userId: true,
        workspaceId: true,
        role: true,
      },
    });

    if (!member) {
      throw new ForbiddenException("You are not a member of this workspace");
    }

    if (roles.length > 0 && !roles.includes(member.role)) {
      throw new ForbiddenException("Action isn't available for this workspace");
    }

    req.member = member;

    return true;
  }
}
