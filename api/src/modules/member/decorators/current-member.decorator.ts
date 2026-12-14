import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { MemberRequest, MemberRequestObject } from "../types/index.js";

export const CurrentMember = createParamDecorator(
  (key: keyof MemberRequestObject | undefined, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<MemberRequest>();
    return key ? req.member[key] : req.member;
  },
);
