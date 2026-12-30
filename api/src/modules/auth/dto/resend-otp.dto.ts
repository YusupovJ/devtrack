import { IsUUID } from "class-validator";

export class ResendOtpDto {
  /**
   * Latest received `verificationId`
   * @example "3f2b8c1e-9a4d-4e7b-8c21-5d6f7a8b9c0d"
   */
  @IsUUID("4")
  verificationId: string;
}
