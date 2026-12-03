import { type CookieOptions } from "express";
import { REFRESH_EXPIRES_IN_SECONDS } from "../common/constants/index.js";
import "dotenv/config";
import { ConfigService } from "@nestjs/config";

export const getRefreshCookiesOptions = (configService: ConfigService): CookieOptions => {
  const isDev = configService.get<string>("nodeEnv") === "dev";
  return {
    httpOnly: true,
    secure: !isDev,
    sameSite: "lax",
    path: "/auth/refresh",
    maxAge: REFRESH_EXPIRES_IN_SECONDS * 1000,
  };
};
