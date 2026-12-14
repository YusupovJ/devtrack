import { AuthRequest } from "../../../common/types/index.js";
import { MemberRoleEnum } from "../entities/member-role.enum.js";

export interface MemberRequestObject {
  id: number;
  userId: number;
  workspaceId: number;
  role: MemberRoleEnum;
}

export interface MemberRequest extends AuthRequest {
  member: MemberRequestObject;
}
