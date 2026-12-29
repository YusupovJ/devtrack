import { Injectable } from "@nestjs/common";
import { OtpStore } from "./otp.store.js";

@Injectable()
export class OtpService {
  constructor(private readonly otpStore: OtpStore) {}

  issue() {}
}
