import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Redis } from "ioredis";

@Global()
@Module({
  providers: [
    {
      provide: Redis,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        new Redis({
          host: configService.get<string>("redis.host"),
          port: configService.get<number>("redis.port"),
        }),
    },
  ],
  exports: [Redis],
})
export class RedisModule {}
