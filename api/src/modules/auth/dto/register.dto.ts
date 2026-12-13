import { IsEmail, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { DIGIT_OR_SYMBOL_REGEX, UPPER_AND_LOWER_REGEX } from "../../../config/constants.js";

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @IsEmail()
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value))
  email: string;

  @ApiProperty({ example: "String1$" })
  @IsString()
  @MinLength(8)
  @MaxLength(64)
  @Matches(DIGIT_OR_SYMBOL_REGEX, { message: "password must contain digits or symbols" })
  @Matches(UPPER_AND_LOWER_REGEX, { message: "password must contain upper and lower case letters" })
  password: string;
}
