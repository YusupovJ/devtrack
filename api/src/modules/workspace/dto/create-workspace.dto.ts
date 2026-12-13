import { IsString, Matches, MaxLength, MinLength } from "class-validator";
import { Transform } from "class-transformer";
import { SLUG_REGEX } from "../../../config/constants.js";

export class CreateWorkspaceDto {
  @IsString()
  @MinLength(3)
  @MaxLength(60)
  name: string;

  @IsString()
  @MinLength(3)
  @MaxLength(60)
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value))
  @Matches(SLUG_REGEX, { message: "slug must contain only lowercase latin letters, digits and single hyphens" })
  slug: string;
}
