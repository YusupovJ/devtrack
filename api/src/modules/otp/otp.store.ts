import { Injectable } from "@nestjs/common";
import { Redis } from "ioredis";
import { OtpRecord } from "../../common/types/index.js";

@Injectable()
export class OtpStore {
  constructor(private readonly redis: Redis) {}

  save(id: string, otpRecord: OtpRecord, ttlSeconds: number) {
    return this.redis.set(this.key(id), JSON.stringify(otpRecord), "EX", ttlSeconds);
  }

  async find(id: string): Promise<OtpRecord | null> {
    const record = await this.redis.get(this.key(id));
    return record ? JSON.parse(record) : null;
  }

  delete(id: string) {
    return this.redis.del(this.key(id));
  }

  private key(id: string) {
    return `otp:register:${id}`;
  }
}
