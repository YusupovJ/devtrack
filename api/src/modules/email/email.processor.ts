import { Processor, WorkerHost } from "@nestjs/bullmq";
import { BULL_OTP_QUEUE, OTP_EXPIRES_IN_SECONDS } from "../../config/constants.js";
import { Job } from "bullmq";
import { Mailer } from "@nestjs/mail";
import { OtpJobData } from "../../common/types/index.js";

@Processor(BULL_OTP_QUEUE, {
  concurrency: 5,
})
export class EmailProcessor extends WorkerHost {
  constructor(private mailer: Mailer) {
    super();
  }

  async process(job: Job<OtpJobData>) {
    const { email, otp } = job.data;

    await this.mailer.send({
      subject: "Код подтверждения Devtrack",
      template: "otp-template",
      retry: false,
      to: email,
      context: {
        expiresInMinutes: OTP_EXPIRES_IN_SECONDS / 60,
        code: otp,
      },
    });
  }
}
