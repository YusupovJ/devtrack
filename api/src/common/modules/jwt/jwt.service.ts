import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import jwt, { type SignOptions } from "jsonwebtoken";
import { type ITokenPayload } from "../../types/index.js";
import { createHmac, timingSafeEqual } from "crypto";
import { ACCESS_EXPIRES_IN_SECONDS, REFRESH_EXPIRES_IN_SECONDS } from "../../../config/constants.js";

@Injectable()
export class JWTService {
  private jwtAccessSecret: string;
  private jwtRefreshSecret: string;
  private jwtRefreshHash: string;

  private refreshExpiresIn: SignOptions["expiresIn"];
  private accessExpiresIn: SignOptions["expiresIn"];

  constructor(private configService: ConfigService) {
    this.jwtAccessSecret = this.configService.getOrThrow<string>("jwt.accessSecret");
    this.jwtRefreshSecret = this.configService.getOrThrow<string>("jwt.refreshSecret");
    this.jwtRefreshHash = this.configService.getOrThrow<string>("jwt.refreshHash");

    this.accessExpiresIn = ACCESS_EXPIRES_IN_SECONDS;
    this.refreshExpiresIn = REFRESH_EXPIRES_IN_SECONDS;
  }

  signAccessToken(payload: ITokenPayload): string {
    return jwt.sign(payload, this.jwtAccessSecret, { expiresIn: this.accessExpiresIn });
  }

  signRefreshToken(payload: ITokenPayload): string {
    return jwt.sign(payload, this.jwtRefreshSecret, { expiresIn: this.refreshExpiresIn });
  }

  verifyAccessToken(accessToken: string): ITokenPayload | undefined {
    try {
      const jwtPayload = jwt.verify(accessToken, this.jwtAccessSecret, { algorithms: ["HS256"] }) as ITokenPayload;
      return {
        sessionId: jwtPayload.sessionId,
        userId: jwtPayload.userId,
      };
    } catch {
      return;
    }
  }

  verifyRefreshToken(refreshToken: string): ITokenPayload | undefined {
    try {
      const jwtPayload = jwt.verify(refreshToken, this.jwtRefreshSecret, { algorithms: ["HS256"] }) as ITokenPayload;
      return {
        sessionId: jwtPayload.sessionId,
        userId: jwtPayload.userId,
      };
    } catch {
      return;
    }
  }

  hashRefreshToken(refreshToken: string) {
    return createHmac("sha256", this.jwtRefreshHash).update(refreshToken).digest("hex");
  }

  compareRefreshToken(refreshToken: string, encrypted: string) {
    const a = Buffer.from(this.hashRefreshToken(refreshToken), "hex");
    const b = Buffer.from(encrypted, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
