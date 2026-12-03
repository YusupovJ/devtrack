import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { LessThan, Repository } from "typeorm";
import { Session } from "./entities/session.entity.js";
import { REFRESH_EXPIRES_IN_SECONDS } from "../../common/constants/index.js";
import { Cron, CronExpression } from "@nestjs/schedule";

@Injectable()
export class SessionCleanupService {
  constructor(@InjectRepository(Session) private sessionRepo: Repository<Session>) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, { name: "session-cleanup" })
  async removeExpiredSessions() {
    const cutoff = new Date(Date.now() - REFRESH_EXPIRES_IN_SECONDS * 1000);
    const { affected } = await this.sessionRepo.delete({ updatedAt: LessThan(cutoff) });
    // TEMP: Change to NestJs logger
    console.log("[SESSION-CLEANUP] rows affected: ", affected ?? 0);
  }
}
