export class VerificationIdResponseDto {
  /**
   * ID of the latest verification attempt. Send it to `/auth/verify` or `/auth/resend-otp`
   * @example "3f2b8c1e-9a4d-4e7b-8c21-5d6f7a8b9c0d"
   */
  verificationId: string;
}
