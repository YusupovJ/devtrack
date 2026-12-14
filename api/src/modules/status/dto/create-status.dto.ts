import { Transform } from "class-transformer";
import { IsBoolean, IsString, MaxLength, MinLength, ValidateIf } from "class-validator";

export class CreateStatusDto {
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @MinLength(1)
  @MaxLength(50)
  name: string;

  /**
   * Marks status as final: tasks in this status are considered completed
   */
  // Not @IsOptional(): it also skips null, and `isDone: null` would reach NOT NULL column
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isDone?: boolean;
}
