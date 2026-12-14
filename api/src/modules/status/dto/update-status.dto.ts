import { PartialType } from "@nestjs/swagger";
import { CreateStatusDto } from "./create-status.dto.js";

// skipNullProperties: false -> fields may be omitted, but explicit null is validated (400 instead of DB error)
export class UpdateStatusDto extends PartialType(CreateStatusDto, { skipNullProperties: false }) {}
