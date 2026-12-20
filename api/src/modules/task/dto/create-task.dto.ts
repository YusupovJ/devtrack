import { IsDate, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { INT4_MAX } from "../../../config/constants.js";
import { Type } from "class-transformer";

export class CreateTaskDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(3)
  priority?: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  deadline?: Date;

  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  position: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  assignedId?: number;

  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  statusId: number;

  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  projectId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(INT4_MAX)
  parentTaskId?: number;
}
