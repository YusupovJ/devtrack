import { IsDate, IsInt, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";
import { INT4_MAX } from "../../../config/constants.js";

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

  @IsDate()
  @IsOptional()
  deadline?: Date;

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
