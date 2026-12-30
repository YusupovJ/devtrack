import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { Redis } from "ioredis";
import { OtpRecord } from "../../common/types/index.js";

@Injectable()
export class OtpStore {
  constructor(private readonly redis: Redis) {}

  save(id: string, otpRecord: OtpRecord, ttlSeconds: number) {
    return this.redis.set(this.otpKey(id), JSON.stringify(otpRecord), "EX", ttlSeconds);
  }

  async find(id: string): Promise<OtpRecord | null> {
    const record = await this.redis.get(this.otpKey(id));
    return record ? JSON.parse(record) : null;
  }

  delete(id: string) {
    return this.redis.del(this.otpKey(id));
  }

  async incrementAttempts(id: string, ttlSeconds: number) {
    const key = this.attemptsKey(id);
    const results = await this.redis.multi().incr(key).expire(key, ttlSeconds).exec();

    const [error, attempts] = results![0];
    if (error) throw error;

    return attempts as number;
  }

  async setDelay(email: string, ttlSeconds: number) {
    const value = await this.redis.set(this.delayKey(email), 1, "EX", ttlSeconds, "NX");
    if (!value) throw new HttpException("Too Many Requests", HttpStatus.TOO_MANY_REQUESTS);
  }

  private otpKey(id: string) {
    return `otp:register:${id}`;
  }

  private attemptsKey(id: string) {
    return `${this.otpKey(id)}:attempts`;
  }

  private delayKey(email: string) {
    return `otp:delay:${email}`;
  }
}
