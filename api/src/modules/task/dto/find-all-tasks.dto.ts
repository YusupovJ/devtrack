import { Type } from "class-transformer";
import { IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";
import { QueryDto } from "../../../common/dto/query.dto.js";
import { INT4_MAX } from "../../../config/constants.js";
import { SortOrderEnum } from "../../../common/types/index.js";

export enum TaskSortFieldEnum {
  POSITION = "position",
  PRIORITY = "priority",
  DEADLINE = "deadline",
  CREATED_AT = "createdAt",
}

export class FindAllTasksDto extends QueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  projectId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  statusId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  assignedId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3)
  priority?: number;

  @IsOptional()
  @IsEnum(TaskSortFieldEnum)
  sortBy: TaskSortFieldEnum = TaskSortFieldEnum.POSITION;

  @IsOptional()
  @IsEnum(SortOrderEnum)
  order: SortOrderEnum = SortOrderEnum.ASC;
}
