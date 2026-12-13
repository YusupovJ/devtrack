import { Reflector } from "@nestjs/core";
import { MemberRoleEnum } from "../entities/member-role.enum.js";

export const MembershipOptions = Reflector.createDecorator<{ roles: MemberRoleEnum[]; paramName: string }>();
