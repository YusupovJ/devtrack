import { applyDecorators, UseGuards } from "@nestjs/common";
import { MemberRoleEnum } from "../entities/member-role.enum.js";
import { AuthRequired } from "../../../common/decorators/auth-required.decorator.js";
import { ApiForbiddenResponse, ApiHeader } from "@nestjs/swagger";
import { MembershipGuard } from "../guards/membership.guard.js";
import { MembershipOptions } from "./membership-options.decorator.js";

export const CheckMembership = (roles: MemberRoleEnum[] = []) =>
  applyDecorators(
    ApiHeader({ name: "x-workspace-slug", description: "Slug of the current workspace", required: true }),
    MembershipOptions({ roles }),
    AuthRequired(),
    ApiForbiddenResponse({ description: "Action isn't available or you're not member of this workspace" }),
    UseGuards(MembershipGuard),
  );
