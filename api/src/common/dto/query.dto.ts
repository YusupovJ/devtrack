import { IsOptional, IsString } from "class-validator";
import { PaginationDto } from "./pagination.dto.js";

export class QueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;
}
