import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Reflector } from "@nestjs/core";
import { Member } from "../entities/member.entity.js";
import { AuthRequest } from "../../../common/types/index.js";
import { parseIdOrSlug } from "../../../common/helpers/parse-id-or-slug.js";
import { MembershipOptions } from "../decorators/membership-options.decorator.js";

@Injectable()
export class MembershipGuard implements CanActivate {
  constructor(
    @InjectRepository(Member) private memberRepo: Repository<Member>,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();

    const { roles, paramName } = this.reflector.get(MembershipOptions, context.getHandler());
    const param = req.params[paramName];

    if (typeof param !== "string") {
      throw new BadRequestException("Incorrect workspace");
    }

    const userId = req.payload.userId;
    const filterWorkspace = parseIdOrSlug(param);

    const member = await this.memberRepo.findOne({
      where: { userId, workspace: filterWorkspace },
      select: { id: true, role: true },
    });

    if (!member) {
      throw new ForbiddenException("You are not a member of this workspace");
    }

    if (roles.length > 0 && !roles.includes(member.role)) {
      throw new ForbiddenException("Action isn't available for this workspace");
    }

    return true;
  }
}
