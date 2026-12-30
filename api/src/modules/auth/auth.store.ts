import { Injectable } from "@nestjs/common";
import { Redis } from "ioredis";

@Injectable()
export class AuthStore {
  constructor(private readonly redis: Redis) {}

  softIncrementAttempts(ip: string, ttlSeconds: number) {
    return this.incrementAttempts(this.softAttemptsKey(ip), ttlSeconds);
  }

  strictIncrementAttempts(ip: string, email: string, ttlSeconds: number) {
    return this.incrementAttempts(this.strictAttemptsKey(ip, email), ttlSeconds);
  }

  delStrictIncrementAttempts(ip: string, email: string) {
    return this.redis.del(this.strictAttemptsKey(ip, email));
  }

  private async incrementAttempts(key: string, ttlSeconds: number) {
    const results = await this.redis.multi().incr(key).expire(key, ttlSeconds, "NX").exec();

    const [error, attempts] = results![0];
    if (error) throw error;

    return attempts as number;
  }

  private strictAttemptsKey(ip: string, email: string) {
    return `login:${ip}:${email}`;
  }

  private softAttemptsKey(ip: string) {
    return `login:${ip}`;
  }
}
