import { BadRequestException, Injectable } from "@nestjs/common";
import { OtpStore } from "./otp.store.js";
import { ConfigService } from "@nestjs/config";
import { OTP_EXPIRES_IN_SECONDS, OTP_LENGTH, OTP_MAX_ATTEMPTS } from "../../config/constants.js";
import { createHmac, randomInt, randomUUID, timingSafeEqual } from "crypto";

@Injectable()
export class OtpService {
  private readonly otpSecret: string;

  constructor(
    private readonly otpStore: OtpStore,
    private readonly configService: ConfigService,
  ) {
    this.otpSecret = configService.getOrThrow<string>("otpSecret");
  }

  async issue(email: string) {
    const id = randomUUID();

    const otp = this.generateOtp();
    const hashedOtp = this.hashOtp(id, otp);

    const otpRecord = {
      hashedOtp,
      email,
    };

    await this.otpStore.save(id, otpRecord, OTP_EXPIRES_IN_SECONDS);

    return { id, otp };
  }

  async verify(id: string, otp: string) {
    const otpRecord = await this.otpStore.find(id);
    if (!otpRecord) throw this.invalidCode();

    const attempts = await this.otpStore.incrementAttempts(id, OTP_EXPIRES_IN_SECONDS);
    if (attempts > OTP_MAX_ATTEMPTS) throw this.invalidCode();

    const compareOtp = this.compareOtp(id, otp, otpRecord?.hashedOtp);
    if (!compareOtp) throw this.invalidCode();

    const deleted = await this.otpStore.delete(id);
    if (deleted !== 1) throw this.invalidCode();

    return { id, email: otpRecord.email };
  }

  private generateOtp(): string {
    const nodeEnv = this.configService.get<string>("nodeEnv");
    const otp = randomInt(0, 10 ** OTP_LENGTH)
      .toString()
      .padStart(OTP_LENGTH, "0");

    if (nodeEnv === "dev") {
      console.log(otp);
    }

    return otp;
  }

  private hashOtp(id: string, otp: string) {
    return createHmac("sha256", this.otpSecret).update(`${id}:${otp}`).digest("hex");
  }

  private compareOtp(id: string, otp: string, otpHash: string = "") {
    const a = Buffer.from(this.hashOtp(id, otp), "hex");
    const b = Buffer.from(otpHash, "hex");

    return a.length === b.length && timingSafeEqual(a, b);
  }

  private invalidCode() {
    return new BadRequestException("Code is invalid or expired");
  }
}
