import { Module } from "@nestjs/common";
import { OtpStore } from "./otp.store.js";
import { OtpService } from "./otp.service.js";

@Module({
  providers: [OtpService, OtpStore],
})
export class OtpModule {}
