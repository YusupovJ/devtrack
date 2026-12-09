import { Global, Module } from "@nestjs/common";
import { JWTService } from "./jwt.service.js";

@Global()
@Module({
  providers: [JWTService],
  exports: [JWTService],
})
export class JWTModule {}
