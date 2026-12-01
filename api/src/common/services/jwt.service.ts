import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import jwt, { type SignOptions } from "jsonwebtoken";
import { type ITokenPayload } from "../types/index.js";
import { ACCESS_EXPIRES_IN_SECONDS, REFRESH_EXPIRES_IN_SECONDS } from "../constants/index.js";

@Injectable()
export class JWTService {
  private jwtAccessSecret: string;
  private jwtRefreshSecret: string;

  private refreshExpiresIn: SignOptions["expiresIn"];
  private accessExpiresIn: SignOptions["expiresIn"];
  constructor(private configService: ConfigService) {
    this.jwtAccessSecret = this.configService.getOrThrow<string>("jwt.accessSecret");
    this.jwtRefreshSecret = this.configService.getOrThrow<string>("jwt.refreshSecret");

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
      return jwt.verify(accessToken, this.jwtAccessSecret, { algorithms: ["HS256"] }) as ITokenPayload;
    } catch {
      return;
    }
  }

  verifyRefreshToken(refreshToken: string): ITokenPayload | undefined {
    try {
      return jwt.verify(refreshToken, this.jwtRefreshSecret, { algorithms: ["HS256"] }) as ITokenPayload;
    } catch {
      return;
    }
  }
}
