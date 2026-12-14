import { PartialType } from "@nestjs/swagger";
import { CreateProjectDto } from "./create-project.dto.js";

// skipNullProperties: false -> fields may be omitted, but explicit null is validated (400 instead of DB error)
export class UpdateProjectDto extends PartialType(CreateProjectDto, { skipNullProperties: false }) {}
