import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { FileTemplateEngine, MailModule, SmtpTransport } from "@nestjs/mail";
import { EmailService } from "./email.service.js";
import { BullModule } from "@nestjs/bullmq";
import { BULL_OTP_QUEUE } from "../../config/constants.js";
import { EmailProcessor } from "./email.processor.js";

@Module({
  imports: [
    BullModule.registerQueue({
      name: BULL_OTP_QUEUE,
    }),
    MailModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const url = configService.getOrThrow<string>("mail.url");
        const from = configService.getOrThrow<string>("mail.from");
        const templatesDir = import.meta.dirname + "../../../mail/templates";

        return {
          transport: new SmtpTransport({ url }),
          from,
          templates: new FileTemplateEngine({ dir: templatesDir }),
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [EmailService, EmailProcessor],
  exports: [EmailService],
})
export class EmailModule {}
