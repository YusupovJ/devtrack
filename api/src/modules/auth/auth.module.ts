import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { UserModule } from "../user/user.module.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Session } from "./entities/session.entity.js";
import { User } from "../user/entities/user.entity.js";
import { SessionCleanupService } from "./session-cleanup.service.js";
import { OtpModule } from "../otp/otp.module.js";
import { EmailModule } from "../email/email.module.js";
import { AuthStore } from "./auth.store.js";

@Module({
  imports: [TypeOrmModule.forFeature([Session, User]), UserModule, OtpModule, EmailModule],
  controllers: [AuthController],
  providers: [AuthService, SessionCleanupService, AuthStore],
})
export class AuthModule {}
