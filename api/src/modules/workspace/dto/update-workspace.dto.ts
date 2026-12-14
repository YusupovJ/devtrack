import { PartialType } from "@nestjs/swagger";
import { CreateWorkspaceDto } from "./create-workspace.dto.js";

// skipNullProperties: false -> fields may be omitted, but explicit null is validated (400 instead of DB error)
export class UpdateWorkspaceDto extends PartialType(CreateWorkspaceDto, { skipNullProperties: false }) {}
