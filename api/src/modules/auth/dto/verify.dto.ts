import { IsNumberString, IsUUID, Length } from "class-validator";
import { OTP_LENGTH } from "../../../config/constants.js";

export class VerifyDto {
  /**
   * Latest received `verificationId`
   * @example "3f2b8c1e-9a4d-4e7b-8c21-5d6f7a8b9c0d"
   */
  @IsUUID("4")
  verificationId: string;

  /**
   * Code from the email
   * @example "007249"
   */
  @IsNumberString()
  @Length(OTP_LENGTH, OTP_LENGTH)
  otp: string;
}
