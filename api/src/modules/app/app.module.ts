import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import configuration from "../../config/envConfig.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TypeOrmConfigService } from "../../config/typeorm.js";
import { UserModule } from "../user/user.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { ScheduleModule } from "@nestjs/schedule";
import { WorkspaceModule } from "../workspace/workspace.module.js";
import { MemberModule } from "../member/member.module.js";
import { ProjectModule } from "../project/project.module.js";
import { StatusModule } from "../status/status.module.js";
import { TagModule } from "../tag/tag.module.js";
import { TaskModule } from "../task/task.module.js";
import { CommentModule } from "../comment/comment.module.js";
import { AttachmentModule } from "../attachment/attachment.module.js";
import { JWTModule } from "../../common/modules/jwt/jwt.module.js";
import { RedisModule } from "../../common/modules/redis/redis.module.js";
import { BullModule } from "@nestjs/bullmq";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useClass: TypeOrmConfigService,
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      imports: [ConfigModule],
      useFactory(configService: ConfigService) {
        return {
          connection: {
            host: configService.getOrThrow<string>("redis.host"),
            port: configService.getOrThrow<string>("redis.port"),
          },
        };
      },
    }),
    RedisModule,
    JWTModule,
    ScheduleModule.forRoot(),
    UserModule,
    AuthModule,
    WorkspaceModule,
    MemberModule,
    ProjectModule,
    StatusModule,
    TagModule,
    TaskModule,
    CommentModule,
    AttachmentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
