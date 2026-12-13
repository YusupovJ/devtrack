import { applyDecorators, UseGuards } from "@nestjs/common";
import { MemberRoleEnum } from "../entities/member-role.enum.js";
import { AuthRequired } from "../../../common/decorators/auth-required.decorator.js";
import { ApiForbiddenResponse, ApiParam, ApiParamOptions } from "@nestjs/swagger";
import { MembershipGuard } from "../guards/membership.guard.js";
import { MembershipOptions } from "./membership-options.decorator.js";

export const CheckMembership = (
  roles: MemberRoleEnum[] = [],
  paramName: string = "workspaceId",
  apiParamOptions?: Omit<ApiParamOptions, "name">,
) =>
  applyDecorators(
    MembershipOptions({ roles, paramName }),
    AuthRequired(),
    ApiParam({ name: paramName, description: "ID of the workspace", ...apiParamOptions }),
    ApiForbiddenResponse({ description: "Action isn't available or you're not member of this workspace" }),
    UseGuards(MembershipGuard),
  );
