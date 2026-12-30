import { Injectable } from "@nestjs/common";
import { BULL_OTP_QUEUE, BULL_SEND_OTP_JOB } from "../../config/constants.js";
import { Queue } from "bullmq";
import { InjectQueue } from "@nestjs/bullmq";

@Injectable()
export class EmailService {
  constructor(@InjectQueue(BULL_OTP_QUEUE) private otpQueue: Queue) {}

  async sendOtp(email: string, otp: string, delay?: number) {
    await this.otpQueue.add(
      BULL_SEND_OTP_JOB,
      { email, otp },
      {
        attempts: 5,
        removeOnComplete: true,
        removeOnFail: true,
        delay,
        backoff: {
          type: "exponential",
          delay: 15_000,
        },
      },
    );
  }
}
